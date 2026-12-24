#!/usr/bin/env python3
"""WATcode C/C++ supervisor.

TRUSTED code, baked into the sandbox-c image. It runs once per submission, as PID 1 of a
throwaway container, and does for C and C++ what harness/runner.rkt does for Racket:

  1. Read ONE JSON request from stdin, then close stdin:
     { nonce, language, profile, code, support, tests, limits }.
  2. Compile the student's file by itself. Its diagnostics are safe to show.
  3. Build the public tests into a driver, run each test in its own process, and compare its
     stdout with the expected output here, in this process.
  4. Kill every leftover process, wipe the build folder, and only then write and run the hidden
     tests' driver. Nothing the hidden step prints ever leaves this process.
  5. Print ONE line to stdout: <nonce><json>.

The student's code is native code running as the same user, so assume it reads anything it can
reach. That is why:
  - expected outputs and the nonce exist only in this process's memory. They are never compiled
    in, written to disk or handed to the student's process.
  - this process is made non-dumpable (PR_SET_DUMPABLE = 0) before it reads the request, so a
    child can't read /proc/1/mem, /proc/1/fd or attach with ptrace.
  - children get no inherited descriptors except the ones passed on purpose.

The container is still the real boundary: no network, read-only root, no capabilities, cgroup
limits. This program adds per-test limits and keeps hidden tests secret.
"""

from __future__ import annotations

import ctypes
import json
import os
import re
import resource
import secrets
import selectors
import shutil
import signal
import subprocess
import sys
import time
from dataclasses import dataclass, field

# --------------------------------------------------------------------------------------------
# Pure helpers (unit-tested in test_supervisor.py)

PRECOMPILED = {'checked': '/opt/pch/checked/watcode.h', 'fast': '/opt/pch/fast/watcode.h'}

# Where included files may come from: the build folder and the toolchain's own headers.
# Debian keeps the kernel's user-space headers (pulled in through <cerrno>) in /usr/lib/linux.
SYSTEM_INCLUDE_ROOTS = ('/usr/include/', '/usr/lib/gcc/', '/usr/lib/linux/uapi/',
                        '/usr/local/include/', '/opt/pch/')


def compiler_command(language: str, profile: str, *, precompiled: bool = True) -> list[str]:
    """The compiler and flags for a language and profile, without inputs or outputs.

    "checked" (CS 136, CS 246 and the Playground) catches memory errors with AddressSanitizer,
    LeakSanitizer and UBSan. "fast" (CS 240 and CS 341) is plain -O2, because speed is the point.
    """
    if language == 'c':
        cmd = ['gcc', '-std=c99']
    elif language == 'cpp':
        cmd = ['g++', '-std=c++20']
    else:
        raise ValueError(f'unknown language {language!r}')
    cmd += ['-Wall', '-Wextra', '-fdiagnostics-color=never', '-fno-diagnostics-show-caret']
    if profile == 'checked':
        cmd += ['-g', '-O0', '-fno-omit-frame-pointer', '-fsanitize=address,undefined',
                '-fno-sanitize-recover=all']
    elif profile == 'fast':
        cmd += ['-O2']
    else:
        raise ValueError(f'unknown profile {profile!r}')
    # The common C++ headers, precompiled at image build time with exactly these flags.
    if language == 'cpp' and precompiled:
        cmd += ['-include', PRECOMPILED[profile]]
    return cmd


def normalize_output(text: str) -> str:
    """Output as compared: line endings unified, trailing whitespace ignored on every line and at
    the end."""
    lines = text.replace('\r\n', '\n').split('\n')
    return '\n'.join(line.rstrip() for line in lines).rstrip()


def outputs_match(actual: str, expected: str) -> bool:
    return normalize_output(actual) == normalize_output(expected)


def includes_outside(dep_output: str, build_dir: str) -> list[str]:
    """Files named in `gcc -M` output that are neither in the build folder nor system headers."""
    # -M prints "target.o: dep1 dep2 \\\n dep3 ..."; spaces inside names are escaped with "\ ".
    body = dep_output.split(':', 1)[1] if ':' in dep_output else ''
    body = body.replace('\\\n', ' ')
    deps = [d.replace('\\ ', ' ') for d in re.split(r'(?<!\\)\s+', body) if d]
    root = build_dir.rstrip('/') + '/'
    bad = []
    for dep in deps:
        path = os.path.normpath(dep if os.path.isabs(dep) else os.path.join(build_dir, dep))
        if path.startswith(root) or path.startswith(SYSTEM_INCLUDE_ROOTS):
            continue
        bad.append(path)
    return bad


# Names a submission may not define. Sanitizer hooks such as __lsan_is_turned_off or
# __asan_default_options would switch the memory checks off; operator new and delete (mangled
# _Znw, _Zna, _Zdl, _Zda) and C library functions such as free would take allocation out of the
# sanitizers' sight; watcode_ names belong to the test driver.
RESERVED_PREFIXES = ('__asan', '__lsan', '__ubsan', '__sanitizer', '__sancov', '__interceptor',
                     '__msan', '__tsan', '__hwasan', 'watcode', '_Znw', '_Zna', '_Zdl', '_Zda')
# Placement new and delete (operator new(size_t, void*) and friends) are inline in <new> and
# appear as weak symbols wherever a container uses them; they can't be replaced, so they're fine.
PLACEMENT_NEW_DELETE = frozenset({'_ZnwmPv', '_ZnamPv', '_ZdlPvS_', '_ZdaPvS_'})
LIBC_SYMBOLS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'libc-symbols.txt')


def load_libc_symbols(path: str = LIBC_SYMBOLS_FILE) -> frozenset[str]:
    """Every name the C library and libm export (listed at image build time)."""
    try:
        with open(path, encoding='utf-8') as f:
            return frozenset(line.strip() for line in f if line.strip())
    except FileNotFoundError:
        return frozenset()


def forbidden_definition(nm_output: str, libc: frozenset[str],
                         allowed: frozenset[str] = frozenset()) -> str | None:
    """The first global symbol in `nm -P --defined-only` output that a submission may not
    define, or None. Local (lower-case type) symbols are private to the file and harmless."""
    for line in nm_output.splitlines():
        parts = line.split()
        if len(parts) < 2 or not parts[1].isupper() or parts[0] in allowed:
            continue
        name = parts[0]
        if name in PLACEMENT_NEW_DELETE:
            continue
        if name.startswith(RESERVED_PREFIXES) or name in libc:
            return name
    return None


def describe_forbidden(name: str) -> str:
    if name.startswith(('_Znw', '_Zna', '_Zdl', '_Zda')):
        return ('Your code replaces the global operator new or delete, which would hide memory '
                'errors from the checker. Remove it to submit.')
    if name.startswith(RESERVED_PREFIXES):
        return f'Your code defines {name}, a name reserved for the grader. Rename it to submit.'
    return (f'Your code defines {name}, which is also a C library function. Rename it, or make '
            'it static, to submit.')


def defines_main(nm_output: str) -> bool:
    """Whether `nm -P --defined-only` output shows a function called main."""
    for line in nm_output.splitlines():
        parts = line.split()
        if len(parts) >= 2 and parts[0] == 'main' and parts[1] in ('T', 't', 'W'):
            return True
    return False


def scrub_paths(text: str, build_dir: str) -> str:
    """Show the student's files by their plain names, not our folder layout."""
    text = text.replace(build_dir.rstrip('/') + '/', '')
    return text.replace(PRECOMPILED['checked'], 'watcode.h').replace(PRECOMPILED['fast'],
                                                                      'watcode.h')


def trim(text: str, limit: int = 4000) -> str:
    return text if len(text) <= limit else text[:limit] + '\n… (cut short)'


def explain_failure(stderr: str, returncode: int, *, timed_out: bool = False,
                    memory_out: bool = False) -> str | None:
    """A plain sentence for why a test process failed, or None if nothing went wrong.

    Sanitizer reports come first: they explain a crash better than the signal does.
    """
    if timed_out:
        return 'Time limit exceeded.'
    leak = re.search(r'SUMMARY: AddressSanitizer: (\d+) byte\(s\) leaked in (\d+) allocation',
                     stderr)
    if leak:
        n, allocs = int(leak.group(1)), int(leak.group(2))
        where = '' if allocs == 1 else f' (in {allocs} allocations)'
        return f'Memory leak: {n} byte{"s" if n != 1 else ""} were never freed{where}.'
    if memory_out or 'hard rss limit exhausted' in stderr or 'allocation-size-too-big' in stderr \
            or 'out of memory' in stderr:
        return 'Memory limit exceeded.'
    reports = [
        ('heap-use-after-free', 'Use after free: the program used memory after freeing it.'),
        ('double-free', 'Double free: the program freed the same memory twice.'),
        ('heap-buffer-overflow',
         'Out-of-bounds access: the program read or wrote past the end of a heap block.'),
        ('stack-buffer-overflow',
         'Out-of-bounds access: the program read or wrote past the end of a local array.'),
        ('global-buffer-overflow',
         'Out-of-bounds access: the program read or wrote past the end of a global array.'),
        ('stack-overflow', 'Stack overflow: the recursion went too deep.'),
        ('alloc-dealloc-mismatch',
         'Mismatched free: memory was released with the wrong function (free vs delete).'),
        ('bad-free', 'Invalid free: the program freed memory it never allocated.'),
        ('SEGV on unknown address',
         'Segmentation fault: the program used an invalid pointer (often NULL).'),
    ]
    for marker, sentence in reports:
        if marker in stderr:
            return sentence
    ub = re.search(r'runtime error: ([^\n]+)', stderr)
    if ub:
        return f'Undefined behaviour: {ub.group(1).strip()}.'
    assertion = re.search(r"Assertion [`'](.+?)' failed", stderr)
    if assertion:
        return f'Assertion failed: {assertion.group(1)}.'
    if returncode < 0:
        sig = -returncode
        return {
            signal.SIGSEGV: 'Segmentation fault: the program used an invalid pointer.',
            signal.SIGBUS: 'Bus error: the program used an invalid pointer.',
            signal.SIGFPE: 'Arithmetic error, such as dividing by zero.',
            signal.SIGABRT: 'The program aborted.',
            signal.SIGXCPU: 'Time limit exceeded.',
            signal.SIGKILL: 'The program was killed (time or memory limit).',
            signal.SIGXFSZ: 'The program wrote too large a file.',
        }.get(sig, f'The program was stopped by signal {sig}.')
    if returncode != 0:
        return f'The program exited with code {returncode}.'
    return None


def build_driver(language: str, tests: list[dict], has_support: bool) -> str:
    """The tests' translation unit: the student's file, then one function per test.

    It includes the student's file (so templates and static helpers work) after support.h, the
    same order the student's file was checked and compiled in, and exports only
    watcode_count() and watcode_run(i). Everything that decides whether a test finished lives in
    DRIVER_MAIN, a separate translation unit, so no macro of the student's can reach it.
    """
    ext = 'c' if language == 'c' else 'cpp'
    lines = ['/* Generated by the WATcode supervisor. */']
    if has_support:
        lines.append('#include "support.h"')
    lines.append(f'#include "solution.{ext}"')
    if language == 'c':
        lines += ['#include <stdio.h>', '#include <stdlib.h>']
    else:
        lines += ['#include <cstdio>', '#include <cstdlib>', '#include <iostream>']
    for i, test in enumerate(tests):
        lines += [f'static void watcode_test_{i}(void) {{', test['call'], '}']
    table = ', '.join(f'watcode_test_{i}' for i in range(len(tests)))
    flush = '  std::cout.flush();' if language == 'cpp' else ''
    lines += [
        '#ifdef __cplusplus',
        'extern "C" {',
        '#endif',
        f'int watcode_count(void) {{ return {len(tests)}; }}',
        'void watcode_run(int i) {',
        f'  static void (*const tests[])(void) = {{ {table} }};',
        '  tests[i]();',
        flush,
        '}',
        '#ifdef __cplusplus',
        '}',
        '#endif',
        '',
    ]
    return '\n'.join(lines)


# The driver's main, compiled on its own. argv: the test's index, then the number of the pipe
# holding this run's 64-byte secret. After the test returns, it runs the leak check and prints
# the secret's first half if no memory leaked, or its second half if some did. A test that
# never gets here (exit(), _exit(), a crash) prints neither, and fails. Only these two names
# are shared with the student's translation unit.
DRIVER_MAIN = r"""/* Generated by the WATcode supervisor. */
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#if defined(__SANITIZE_ADDRESS__)
#include <sanitizer/lsan_interface.h>
#define WATCODE_LEAKED() (__lsan_do_recoverable_leak_check() != 0)
#else
#define WATCODE_LEAKED() 0
#endif
#ifdef __cplusplus
extern "C" {
#endif
int watcode_count(void);
void watcode_run(int i);
#ifdef __cplusplus
}
#endif

int main(int argc, char **argv) {
  if (argc != 3) return 97;
  int i = atoi(argv[1]);
  int fd = atoi(argv[2]);
  if (i < 0 || i >= watcode_count()) return 97;
  watcode_run(i);
  fflush(NULL);
  int leaked = WATCODE_LEAKED();
  char secret[64];
  if (read(fd, secret, sizeof secret) != (ssize_t)sizeof secret) return 97;
  close(fd);
  if (write(1, leaked ? secret + 32 : secret, 32) != 32) return 97;
  /* Skip atexit handlers and LeakSanitizer's exit-time check: the check above already ran. */
  _exit(0);
}
"""


# --------------------------------------------------------------------------------------------
# Processes


@dataclass
class Outcome:
    returncode: int
    stdout: bytes
    stderr: bytes
    timed_out: bool = False
    overflowed: bool = False
    seconds: float = 0.0


def _child_setup(cpu_seconds: int | None, address_space: int | None, file_size: int):
    def apply():
        if cpu_seconds is not None:
            resource.setrlimit(resource.RLIMIT_CPU, (cpu_seconds, cpu_seconds + 1))
        if address_space is not None:
            resource.setrlimit(resource.RLIMIT_AS, (address_space, address_space))
        resource.setrlimit(resource.RLIMIT_FSIZE, (file_size, file_size))
        resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    return apply


def run_process(argv: list[str], *, cwd: str, timeout: float, output_cap: int,
                stdin: bytes = b'', env: dict[str, str] | None = None,
                marker_fd: int | None = None, cpu_seconds: int | None = None,
                address_space: int | None = None, file_size: int = 16 << 20) -> Outcome:
    """Run argv with a wall-clock limit, keeping at most `output_cap` bytes of each stream.

    The child starts a new session, so a timeout kills its whole process group. As soon as the
    child itself exits, everything else it left running is killed too (even processes that left
    its session), so a background process can neither hold our pipes open nor outlive the test.
    """
    started = time.monotonic()
    proc = subprocess.Popen(
        argv, cwd=cwd, env=env if env is not None else {'PATH': '/usr/bin:/bin'},
        stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        # Only the marker pipe (if any) is inherited; every other descriptor of ours is closed.
        close_fds=True, pass_fds=(marker_fd,) if marker_fd is not None else (),
        start_new_session=True,
        preexec_fn=_child_setup(cpu_seconds, address_space, file_size))
    try:
        proc.stdin.write(stdin)
    except BrokenPipeError:
        pass
    proc.stdin.close()

    chunks = {proc.stdout: [], proc.stderr: []}
    sizes = {proc.stdout: 0, proc.stderr: 0}
    overflowed = timed_out = False
    sel = selectors.DefaultSelector()
    sel.register(proc.stdout, selectors.EVENT_READ)
    sel.register(proc.stderr, selectors.EVENT_READ)
    deadline = started + timeout
    exited = False
    while sel.get_map():
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            timed_out = True
            break
        if not exited and proc.poll() is not None:
            # Reaped by poll(), so kill_everything_else can't take its exit status. What it wrote
            # stays in the pipes; once the leftovers are dead the pipes reach end of file.
            exited = True
            _kill_group(proc.pid)
            kill_everything_else()
        for key, _ in sel.select(min(remaining, 0.05)):
            data = os.read(key.fd, 65536)
            if not data:
                sel.unregister(key.fileobj)
                continue
            stream = key.fileobj
            room = output_cap - sizes[stream]
            if room > 0:
                chunks[stream].append(data[:room])
                sizes[stream] += min(len(data), room)
            if len(data) > room:
                overflowed = True
        if overflowed:
            break
    if timed_out or overflowed:
        _kill_group(proc.pid)
    sel.close()
    try:
        returncode = proc.wait(timeout=max(0.5, deadline - time.monotonic()))
    except subprocess.TimeoutExpired:
        timed_out = True
        _kill_group(proc.pid)
        returncode = proc.wait()
    kill_everything_else()
    proc.stdout.close()
    proc.stderr.close()
    return Outcome(returncode, b''.join(chunks[proc.stdout]), b''.join(chunks[proc.stderr]),
                   timed_out, overflowed, time.monotonic() - started)


def _kill_group(pgid: int) -> None:
    try:
        os.killpg(pgid, signal.SIGKILL)
    except (ProcessLookupError, PermissionError):
        pass


def kill_everything_else() -> None:
    """Kill every process in the container except this one, and reap them.

    kill(-1) from PID 1 reaches every other process we may signal, so a background process the
    student started (even one that left its session) can't outlive this point. Outside a
    container (the image's build-time self-test) this process isn't PID 1, and kill(-1) would hit
    unrelated processes, so it does nothing there.
    """
    if os.getpid() != 1:
        return
    try:
        os.kill(-1, signal.SIGKILL)
    except ProcessLookupError:
        pass
    deadline = time.monotonic() + 2
    while time.monotonic() < deadline:
        try:
            pid, _ = os.waitpid(-1, os.WNOHANG)
        except ChildProcessError:
            return
        if pid == 0:
            time.sleep(0.01)


def make_undumpable() -> None:
    """PR_SET_DUMPABLE = 0: no core dumps, and /proc/<pid>/{mem,fd,environ,...} and ptrace are
    closed to other processes of the same user."""
    libc = ctypes.CDLL(None, use_errno=True)
    if libc.prctl(4, 0, 0, 0, 0) != 0:  # PR_SET_DUMPABLE
        raise OSError(ctypes.get_errno(), 'prctl(PR_SET_DUMPABLE) failed')


# --------------------------------------------------------------------------------------------
# Grading


@dataclass
class Request:
    nonce: str
    language: str
    profile: str
    code: str
    support: str | None
    tests: list[dict]
    time_ms: int
    memory_mb: int
    output_bytes: int
    compile_ms: int
    total_ms: int
    started: float = field(default_factory=time.monotonic)

    @staticmethod
    def parse(raw: dict) -> 'Request':
        limits = raw['limits']
        req = Request(
            nonce=str(raw['nonce']), language=str(raw['language']),
            profile=str(raw['profile']), code=str(raw['code']),
            support=None if raw.get('support') is None else str(raw['support']),
            tests=[{'name': str(t['name']), 'kind': str(t['kind']), 'call': str(t['call']),
                    'expected': str(t['expected']), 'stdin': str(t.get('stdin') or '')}
                   for t in raw.get('tests', [])],
            time_ms=int(limits['timeMs']), memory_mb=int(limits['memoryMb']),
            output_bytes=int(limits['outputBytes']), compile_ms=int(limits['compileMs']),
            total_ms=int(limits['totalMs']))
        if req.language not in ('c', 'cpp') or req.profile not in ('checked', 'fast'):
            raise ValueError('bad language or profile')
        if any(t['kind'] not in ('public', 'hidden') for t in req.tests):
            raise ValueError('bad test kind')
        return req

    def remaining(self) -> float:
        return self.total_ms / 1000 - (time.monotonic() - self.started)

    @property
    def ext(self) -> str:
        return 'c' if self.language == 'c' else 'cpp'


class Workspace:
    """A fresh, randomly named folder under the build root for one step."""

    def __init__(self, root: str):
        self.root = root
        self.dir = ''

    def fresh(self, req: Request) -> str:
        os.makedirs(self.root, mode=0o700, exist_ok=True)
        wipe(self.root)
        self.dir = os.path.join(self.root, 'w' + secrets.token_hex(8))
        os.mkdir(self.dir, 0o700)
        write(os.path.join(self.dir, f'solution.{req.ext}'), req.code)
        if req.support is not None:
            write(os.path.join(self.dir, 'support.h'), req.support)
        return self.dir


def write(path: str, text: str) -> None:
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


def _writable_again(func, path, _exc) -> None:
    # The student's processes run as our user, so they may have made a folder read-only to keep
    # its files. We own it, so give ourselves the permission back and try once more.
    try:
        os.chmod(os.path.dirname(path) or '.', 0o700)
        if os.path.isdir(path) and not os.path.islink(path):
            os.chmod(path, 0o700)
        func(path)
    except OSError:
        pass


def wipe(folder: str) -> None:
    """Empty a folder the student's processes could write to."""
    if not os.path.isdir(folder):
        return
    for name in os.listdir(folder):
        path = os.path.join(folder, name)
        if os.path.isdir(path) and not os.path.islink(path):
            os.chmod(path, 0o700)
            shutil.rmtree(path, onexc=_writable_again)
        else:
            try:
                os.unlink(path)
            except OSError:
                pass


class CompileFailed(Exception):
    def __init__(self, message: str, timed_out: bool = False):
        super().__init__(message)
        self.message = message
        self.timed_out = timed_out


def _cc(req: Request, cwd: str, args: list[str], *, precompiled: bool) -> Outcome:
    timeout = min(req.compile_ms / 1000, max(0.5, req.remaining()))
    out = run_process(compiler_command(req.language, req.profile, precompiled=precompiled) + args,
                      cwd=cwd, timeout=timeout, output_cap=256 * 1024,
                      env={'PATH': '/usr/bin:/bin', 'TMPDIR': cwd})
    kill_everything_else()
    if out.timed_out:
        raise CompileFailed('Compilation took too long and was stopped.', timed_out=True)
    return out


def compile_step(req: Request, cwd: str, args: list[str], *, precompiled: bool = True) -> str:
    """Run the compiler; return its warnings, or raise CompileFailed with its errors."""
    out = _cc(req, cwd, args, precompiled=precompiled)
    text = scrub_paths(out.stderr.decode('utf-8', 'replace'), cwd)
    if out.returncode != 0:
        raise CompileFailed(trim(text.strip()) or 'Compilation failed.')
    return trim(text, 64 * 1024)


def check_includes(req: Request, cwd: str, args: list[str]) -> None:
    """Refuse a compile whose #includes reach outside the build folder and system headers.

    Runs the preprocessor with exactly the flags (precompiled headers and -include of support.h
    included) of the compile it guards, so a conditional #include can't take one path here and
    another there. Checked before compiling, so a file outside can't be quoted in an error.
    """
    out = _cc(req, cwd, ['-M'] + args, precompiled=True)
    if out.returncode != 0:
        raise CompileFailed(trim(scrub_paths(out.stderr.decode('utf-8', 'replace'), cwd).strip())
                            or 'Compilation failed.')
    outside = includes_outside(out.stdout.decode('utf-8', 'replace'), cwd)
    if outside:
        raise CompileFailed('Only standard headers and the problem\'s own files can be '
                            f'#included (not {outside[0]}).')


def defined_symbols(cwd: str, obj: str) -> str:
    nm = run_process(['nm', '-P', '--defined-only', obj], cwd=cwd, timeout=10,
                     output_cap=4 << 20)
    return nm.stdout.decode('utf-8', 'replace')


LIBC_SYMBOLS = load_libc_symbols()


def check_student_file(req: Request, cwd: str) -> str:
    """Compile the student's file by itself. Returns warnings; raises CompileFailed.

    It is compiled after support.h (-include), exactly as the test driver will see it.
    """
    src = f'solution.{req.ext}'
    support = ['-include', 'support.h'] if req.support is not None else []
    check_includes(req, cwd, support + [src])
    warnings = compile_step(req, cwd, support + ['-c', src, '-o', 'solution.o'])
    symbols = defined_symbols(cwd, 'solution.o')
    if defines_main(symbols):
        raise CompileFailed('Your file defines main, but the tests provide their own. Remove '
                            'main to submit, or use the Playground to run a whole program.')
    bad = forbidden_definition(symbols, LIBC_SYMBOLS)
    if bad is not None:
        raise CompileFailed(describe_forbidden(bad))
    return warnings


def sanitizer_env(req: Request) -> dict[str, str]:
    env = {'PATH': '/usr/bin:/bin'}
    if req.profile == 'checked':
        env['ASAN_OPTIONS'] = ':'.join([
            'detect_leaks=1', 'halt_on_error=1', 'abort_on_error=0', 'symbolize=0',
            f'hard_rss_limit_mb={req.memory_mb}', 'allocator_may_return_null=0',
            'print_summary=1', 'color=never'])
        env['UBSAN_OPTIONS'] = 'halt_on_error=1:print_stacktrace=0:color=never'
        env['LSAN_OPTIONS'] = 'print_suppressions=0'
    return env


@dataclass
class TestRun:
    outcome: Outcome
    sentence: str | None
    stdout: bytes


def run_one(req: Request, cwd: str, binary: str, argv: list[str], stdin: str,
            secret: bytes | None) -> TestRun:
    """Run a built program once.

    With a secret (a test), the program's output must end with the secret's first half (it
    finished, no leaks) or second half (it finished, memory leaked); otherwise it fails.
    """
    read_end: int | None = None
    if secret is not None:
        # 64 bytes fit in any pipe buffer, so writing and closing never blocks.
        read_end, write_end = os.pipe()
        os.write(write_end, secret)
        os.close(write_end)
    time_s = req.time_ms / 1000
    try:
        out = run_process(
            [binary] + argv + ([str(read_end)] if read_end is not None else []), cwd=cwd,
            stdin=stdin.encode('utf-8'),
            timeout=max(0.1, min(time_s + 0.5, req.remaining())), output_cap=req.output_bytes,
            env=sanitizer_env(req), marker_fd=read_end, cpu_seconds=max(1, int(time_s + 0.999)),
            address_space=None if req.profile == 'checked' else req.memory_mb << 20)
    finally:
        if read_end is not None:
            os.close(read_end)
    kill_everything_else()
    stderr = out.stderr.decode('utf-8', 'replace')
    memory_out = req.profile == 'fast' and (b'bad_alloc' in out.stderr or
                                            b'Cannot allocate memory' in out.stderr)
    stdout = out.stdout
    if out.overflowed:
        return TestRun(out, 'Output limit exceeded.', stdout)
    sentence = explain_failure(stderr, out.returncode, timed_out=out.timed_out,
                               memory_out=memory_out)
    if secret is not None:
        clean, leaked = secret[:32], secret[32:]
        if stdout.endswith(clean):
            stdout = stdout[:-32]
        elif stdout.endswith(leaked):
            stdout = stdout[:-32]
            # The report normally explains it; it may be missing if stderr was closed.
            if sentence is None or not sentence.startswith('Memory leak'):
                sentence = 'Memory leak: some memory was never freed.'
        elif sentence is None:
            sentence = 'The program exited before the test finished.'
    return TestRun(out, sentence, stdout)


def build_tests(req: Request, cwd: str, tests: list[dict]) -> str:
    """Write and build the driver for `tests`; returns the binary. Raises CompileFailed."""
    ext = req.ext
    write(os.path.join(cwd, f'tests.{ext}'),
          build_driver(req.language, tests, req.support is not None))
    write(os.path.join(cwd, f'main.{ext}'), DRIVER_MAIN)
    check_includes(req, cwd, [f'tests.{ext}'])
    compile_step(req, cwd, ['-c', f'tests.{ext}', '-o', 'tests.o'])
    bad = forbidden_definition(defined_symbols(cwd, 'tests.o'), LIBC_SYMBOLS,
                               allowed=frozenset({'watcode_count', 'watcode_run'}))
    if bad is not None:
        raise CompileFailed(describe_forbidden(bad))
    compile_step(req, cwd, ['-c', f'main.{ext}', '-o', 'main.o'], precompiled=False)
    link = ['-lm'] if req.language == 'c' else []
    compile_step(req, cwd, ['tests.o', 'main.o', '-o', 'driver'] + link, precompiled=False)
    return os.path.join(cwd, 'driver')


def run_tests(req: Request, ws: Workspace, kind: str) -> list[dict]:
    """Build one driver for the tests of `kind` and run each in its own process."""
    tests = [t for t in req.tests if t['kind'] == kind]
    if not tests:
        return []
    cwd = ws.fresh(req)
    try:
        binary = build_tests(req, cwd, tests)
    except CompileFailed:
        if kind == 'hidden':
            # Never say why: the message would quote hidden test code.
            return [{'name': t['name'], 'kind': kind, 'passed': False} for t in tests]
        raise

    results = []
    for i, test in enumerate(tests):
        if req.remaining() <= 0:
            result = {'name': test['name'], 'kind': kind, 'passed': False}
            if kind == 'public':
                result['error'] = 'Time limit exceeded.'
            results.append(result)
            continue
        run = run_one(req, cwd, binary, [str(i)], test['stdin'],
                      secrets.token_hex(32).encode())
        actual = run.stdout.decode('utf-8', 'replace')
        passed = run.sentence is None and outputs_match(actual, test['expected'])
        result = {'name': test['name'], 'kind': kind, 'passed': passed}
        if kind == 'public':
            result['expected'] = normalize_output(test['expected'])
            result['actual'] = normalize_output(actual)
            if run.sentence:
                result['error'] = run.sentence
        results.append(result)
    return results


# Writable places a student's process could leave something in. /build is wiped separately.
SCRATCH_DIRS = ('/tmp', '/dev/shm')


def grade(req: Request, build_root: str) -> dict:
    ws = Workspace(build_root)
    started = time.monotonic()
    # The reported duration stops when the public tests do, so it says nothing about the
    # hidden ones (a hidden test could otherwise sleep for as long as its input says).
    stopped: list[float] = []

    def finish(status: str, output: str = '', tests=None, error: str | None = None) -> dict:
        end = stopped[0] if stopped else time.monotonic()
        result = {'status': status, 'output': output, 'outputTruncated': False,
                  'tests': tests or [], 'durationMs': int((end - started) * 1000)}
        if error:
            result['error'] = error
        return result

    cwd = ws.fresh(req)
    if not req.tests:
        return playground(req, cwd, finish)

    try:
        warnings = check_student_file(req, cwd)
    except CompileFailed as err:
        return finish('timeout' if err.timed_out else 'compile_error', error=err.message)
    try:
        public = run_tests(req, ws, 'public')
    except CompileFailed as err:
        return finish('compile_error', output=warnings,
                      error='The tests could not be compiled with your code:\n' + err.message)
    stopped.append(time.monotonic())
    # Before anything hidden touches the disk: nothing the student started is still running,
    # and nothing they wrote is left (run_tests starts from a wiped, freshly named folder).
    kill_everything_else()
    if os.getpid() == 1:
        for folder in SCRATCH_DIRS:
            wipe(folder)
    hidden = run_tests(req, ws, 'hidden')
    kill_everything_else()
    wipe(build_root)
    return finish('ok', output=trim(warnings.strip(), 8000), tests=public + hidden)


def playground(req: Request, cwd: str, finish) -> dict:
    """Compile and run a whole program, the way a student would at a terminal."""
    src = f'solution.{req.ext}'
    try:
        check_includes(req, cwd, [src])
        link = ['-lm'] if req.language == 'c' else []
        compile_step(req, cwd, [src, '-o', 'program'] + link)
    except CompileFailed as err:
        return finish('timeout' if err.timed_out else 'compile_error', error=err.message)
    run = run_one(req, cwd, os.path.join(cwd, 'program'), [], '', None)
    output = run.stdout.decode('utf-8', 'replace')
    if run.outcome.overflowed:
        return finish('output_limit', output=output, error='Output limit exceeded.')
    if run.sentence is None:
        return finish('ok', output=output)
    status = ('timeout' if 'Time limit' in run.sentence else
              'memory_limit' if 'Memory limit' in run.sentence else 'runtime_error')
    return finish(status, output=output, error=run.sentence)


def main() -> None:
    make_undumpable()
    raw = sys.stdin.buffer.read()
    # Nothing else ever reads our stdin: point fd 0 at /dev/null so no child can inherit it.
    null = os.open('/dev/null', os.O_RDONLY)
    os.dup2(null, 0)
    os.close(null)
    build_root = os.environ.get('WATCODE_BUILD_ROOT', '/build')
    try:
        req = Request.parse(json.loads(raw))
    except (ValueError, KeyError, TypeError) as err:
        # The worker never sends a bad request; if it does, there is no nonce to trust.
        print(f'bad request: {type(err).__name__}', file=sys.stderr)
        sys.exit(2)
    try:
        result = grade(req, build_root)
    except Exception as err:  # noqa: BLE001 - report, never leak details
        print(f'supervisor error: {type(err).__name__}', file=sys.stderr)
        result = {'status': 'internal_error', 'output': '', 'outputTruncated': False,
                  'tests': [], 'durationMs': 0, 'error': 'The grader failed on our side.'}
    sys.stdout.write(req.nonce + json.dumps(result, ensure_ascii=False) + '\n')
    sys.stdout.flush()


if __name__ == '__main__':
    main()
