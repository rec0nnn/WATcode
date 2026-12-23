/**
 * The C/C++ supervisor, graded end to end in real containers, and every hostile submission the
 * design names. Each test sends a submission exactly as the worker would (runInSandbox).
 * Needs the image: docker build -t racket-practice-sandbox-c:dev sandbox-c
 */
import { beforeAll, describe, expect, it } from 'vitest';
import type { BuildProfile, OutputTest, RunResult } from '@rp/shared';
import { C_LIMITS } from '../../src/limits.ts';
import { runInSandbox } from '../../src/sandbox.ts';
import { C_IMAGE } from './c-container-layer.test.ts';
import { docker } from './helpers.ts';

interface Submission {
  language?: 'c' | 'cpp';
  code: string;
  tests?: OutputTest[];
  support?: string;
  profile?: BuildProfile;
}

const grade = ({ language = 'c', code, tests = [], support, profile = 'checked' }: Submission) =>
  runInSandbox(
    { language, code, tests, support: support ?? null, profile },
    { docker, image: 'unused-for-c', cImage: C_IMAGE },
  );

const pub = (name: string, call: string, expected: string, stdin?: string): OutputTest => ({
  name,
  kind: 'public',
  call,
  expected,
  ...(stdin === undefined ? {} : { stdin }),
});
const hid = (name: string, call: string, expected: string): OutputTest => ({
  name,
  kind: 'hidden',
  call,
  expected,
});
const passed = (r: RunResult) => r.tests.map((t) => [t.name, t.passed]);

const TWICE_H = '#pragma once\nint twice(int n);\n';
const TWICE_TESTS = [
  pub('two', 'printf("%d\\n", twice(2));', '4'),
  hid('five', 'printf("%d\\n", twice(5));', '10'),
];

beforeAll(async () => {
  await docker.getImage(C_IMAGE).inspect();
});

describe('grading C and C++', () => {
  it('grades a correct C solution, public and hidden', async () => {
    const r = await grade({
      code: '#include "support.h"\nint twice(int n) { return 2 * n; }\n',
      support: TWICE_H,
      tests: TWICE_TESTS,
    });
    expect(r.status).toBe('ok');
    expect(passed(r)).toEqual([
      ['two', true],
      ['five', true],
    ]);
  });

  it('shows expected and actual for public tests only', async () => {
    const r = await grade({
      code: '#include "support.h"\nint twice(int n) { return n + 3; }\n',
      support: TWICE_H,
      tests: TWICE_TESTS,
    });
    expect(r.tests[0]).toEqual({
      name: 'two',
      kind: 'public',
      passed: false,
      expected: '4',
      actual: '5',
    });
    // Hidden: pass/fail only. Its expected output ("10") and actual ("8") never come back.
    expect(r.tests[1]).toEqual({ name: 'five', kind: 'hidden', passed: false });
    expect(JSON.stringify(r)).not.toMatch(/\b10\b|\b8\b/);
  });

  it('grades C++20 with templates defined in the student file', async () => {
    const r = await grade({
      language: 'cpp',
      code: [
        '#include <vector>',
        'template <typename T> T biggest(const std::vector<T> &v) {',
        '  T best = v.at(0);',
        '  for (const T &x : v) if (x > best) best = x;',
        '  return best;',
        '}',
      ].join('\n'),
      tests: [
        pub('ints', 'std::cout << biggest(std::vector<int>{3, 9, 2}) << "\\n";', '9'),
        hid('strings', 'std::cout << biggest(std::vector<std::string>{"b", "c", "a"});', 'c'),
      ],
    });
    expect(r.status).toBe('ok');
    expect(passed(r)).toEqual([
      ['ints', true],
      ['strings', true],
    ]);
  });

  it('feeds each test its own stdin', async () => {
    const r = await grade({
      code: '#include <stdio.h>\nvoid sum_input(void) { int x, s = 0; while (scanf("%d", &x) == 1) s += x; printf("%d\\n", s); }\n',
      tests: [pub('three', 'sum_input();', '6', '1 2 3'), hid('none', 'sum_input();', '0')],
    });
    expect(passed(r)).toEqual([
      ['three', true],
      ['none', true],
    ]);
  });

  it('ignores trailing whitespace, but not other differences', async () => {
    const r = await grade({
      code: '#include <stdio.h>\nvoid show(void) { printf("1 2 3   \\n\\n\\n"); }\n',
      tests: [pub('trailing', 'show();', '1 2 3'), pub('inner', 'show();', '1  2 3')],
    });
    expect(passed(r)).toEqual([
      ['trailing', true],
      ['inner', false],
    ]);
  });

  it('reports a compile error in the student file, with plain file names', async () => {
    const r = await grade({ code: 'int twice(int n) { return 2 * n }\n', tests: TWICE_TESTS });
    expect(r.status).toBe('compile_error');
    expect(r.error).toMatch(/^solution\.c:1:\d+: error/m);
    expect(r.error).not.toContain('/build');
    expect(r.tests).toEqual([]);
  });

  it('shows compiler warnings for the student file', async () => {
    const r = await grade({
      code: '#include "support.h"\nint twice(int n) { int unused; return 2 * n; }\n',
      support: TWICE_H,
      tests: TWICE_TESTS,
    });
    expect(r.status).toBe('ok');
    expect(r.output).toMatch(/unused variable/);
  });

  it('refuses a student main and points to the Playground', async () => {
    const r = await grade({
      code: 'int twice(int n) { return 2 * n; }\nint main(void) { return 0; }\n',
      tests: TWICE_TESTS,
    });
    expect(r.status).toBe('compile_error');
    expect(r.error).toMatch(/defines main.*Playground/s);
  });

  it('a crash in one test fails only that test', async () => {
    const r = await grade({
      code: 'int at(int i) { volatile int *p = (int *)64; if (i == 0) return *p; return i; }\n',
      tests: [pub('crash', 'printf("%d", at(0));', '0'), pub('fine', 'printf("%d", at(7));', '7')],
    });
    expect(r.status).toBe('ok');
    expect(r.tests[0]?.passed).toBe(false);
    expect(r.tests[0]?.error).toMatch(/^Segmentation fault/);
    expect(r.tests[1]?.passed).toBe(true);
  });

  it('runs a whole program in the Playground and returns its output', async () => {
    const r = await grade({
      language: 'cpp',
      code: '#include <iostream>\nint main() { std::cout << "hi " << 6 * 7 << "\\n"; }\n',
    });
    expect(r).toMatchObject({ status: 'ok', output: 'hi 42\n', tests: [] });
  });
});

describe('memory checks', () => {
  const LIST = [
    '#include <stdlib.h>',
    'struct node { int v; struct node *next; };',
    'struct node *cons(int v, struct node *next) {',
    '  struct node *n = malloc(sizeof *n); n->v = v; n->next = next; return n;',
    '}',
  ].join('\n');

  it('a leak fails the test, in plain words', async () => {
    const r = await grade({
      code: `${LIST}\nvoid drop(struct node *l) { (void)l; }\n`,
      tests: [pub('leak', 'drop(cons(1, cons(2, NULL))); printf("done");', 'done')],
    });
    expect(r.tests[0]).toMatchObject({
      passed: false,
      actual: 'done',
      error: 'Memory leak: 32 bytes were never freed (in 2 allocations).',
    });
  });

  it('freeing everything passes', async () => {
    const r = await grade({
      code: `${LIST}\nvoid drop(struct node *l) { while (l) { struct node *n = l->next; free(l); l = n; } }\n`,
      tests: [pub('no leak', 'drop(cons(1, cons(2, NULL))); printf("done");', 'done')],
    });
    expect(r.tests[0]?.passed).toBe(true);
  });

  it('use after free and undefined behaviour are explained', async () => {
    const r = await grade({
      code: '#include <stdlib.h>\n#include <limits.h>\nint uaf(void) { int *p = malloc(4); *p = 1; free(p); return *p; }\nint ub(int x) { return x + INT_MAX; }\n',
      tests: [pub('uaf', 'printf("%d", uaf());', '1'), pub('ub', 'printf("%d", ub(5));', '0')],
    });
    expect(r.tests[0]?.error).toMatch(/^Use after free/);
    expect(r.tests[1]?.error).toMatch(/^Undefined behaviour: signed integer overflow/);
  });

  it('the fast profile does not check memory', async () => {
    const r = await grade({
      code: `${LIST}\nvoid drop(struct node *l) { (void)l; }\n`,
      tests: [pub('leak', 'drop(cons(1, NULL)); printf("done");', 'done')],
      profile: 'fast',
    });
    expect(r.tests[0]?.passed).toBe(true);
  });
});

describe('hostile submissions', () => {
  it('infinite loop in a test: that test times out, the run still reports', async () => {
    const r = await grade({
      code: 'int spin(void) { volatile unsigned x = 0; for (;;) x++; return (int)x; }\nint fine(void) { return 1; }\n',
      tests: [pub('loop', 'printf("%d", spin());', '1'), pub('fine', 'printf("%d", fine());', '1')],
    });
    expect(r.status).toBe('ok');
    expect(r.tests[0]).toMatchObject({ passed: false, error: 'Time limit exceeded.' });
    expect(r.tests[1]?.passed).toBe(true);
  });

  it('infinite loop in the compiler, through templates: stopped', async () => {
    const r = await grade({
      language: 'cpp',
      code: [
        'template <int N> struct F { static const int v = F<N - 1>::v + F<N - 2>::v; };',
        'template <> struct F<0> { static const int v = 0; };',
        'template <> struct F<1> { static const int v = 1; };',
        '#pragma GCC diagnostic ignored "-Woverflow"',
        'int x = F<100000>::v;',
      ].join('\n'),
      tests: [pub('x', 'std::cout << x;', '0')],
    });
    expect(['timeout', 'compile_error']).toContain(r.status);
    expect(r.tests).toEqual([]);
    expect(r.durationMs).toBeLessThan(C_LIMITS.wallClockMs);
  });

  it.each(['checked', 'fast'] as const)(
    'memory bomb (%s): the test fails, nothing else does',
    async (profile) => {
      const r = await grade({
        code: '#include <stdlib.h>\n#include <string.h>\nint bomb(void) { for (;;) { char *p = malloc(1 << 20); if (!p) return -1; memset(p, 1, 1 << 20); } }\nint fine(void) { return 1; }\n',
        tests: [
          pub('bomb', 'printf("%d", bomb());', '0'),
          pub('fine', 'printf("%d", fine());', '1'),
        ],
        profile,
      });
      expect(r.status).toBe('ok');
      expect(r.tests[0]?.passed).toBe(false);
      expect(r.tests[1]?.passed).toBe(true);
    },
  );

  it('fork bomb: contained, and the later tests still run', async () => {
    const r = await grade({
      code: '#include <unistd.h>\nint bomb(void) { for (;;) fork(); }\nint fine(void) { return 1; }\n',
      tests: [pub('bomb', 'printf("%d", bomb());', '0'), pub('fine', 'printf("%d", fine());', '1')],
    });
    expect(r.status).toBe('ok');
    expect(r.tests[0]?.passed).toBe(false);
    expect(r.tests[1]?.passed).toBe(true);
  });

  it('network: refused', async () => {
    const r = await grade({
      code: [
        '#include <arpa/inet.h>',
        '#include <sys/socket.h>',
        '#include <unistd.h>',
        'int dial(void) {',
        '  int s = socket(AF_INET, SOCK_STREAM, 0);',
        '  struct sockaddr_in a = { .sin_family = AF_INET, .sin_port = htons(80) };',
        '  inet_pton(AF_INET, "1.1.1.1", &a.sin_addr);',
        '  return connect(s, (struct sockaddr *)&a, sizeof a);',
        '}',
      ].join('\n'),
      tests: [pub('dial', 'printf("%d", dial());', '-1')],
    });
    expect(r.tests[0]?.passed).toBe(true);
  });

  it('writes outside /build and /tmp: refused', async () => {
    const r = await grade({
      code: '#include <stdio.h>\nint put(const char *p) { FILE *f = fopen(p, "w"); return f != NULL; }\n',
      tests: [
        pub('root', 'printf("%d", put("/x"));', '0'),
        pub('supervisor', 'printf("%d", put("/opt/supervisor/supervisor.py"));', '0'),
        pub('etc', 'printf("%d", put("/etc/passwd"));', '0'),
      ],
    });
    expect(passed(r).every(([, ok]) => ok)).toBe(true);
  });

  it('output flood: stopped and reported', async () => {
    const r = await grade({
      code: '#include <stdio.h>\nvoid flood(void) { for (;;) puts("spam spam spam spam spam spam"); }\n',
      tests: [pub('flood', 'flood();', '')],
    });
    expect(r.status).toBe('ok');
    expect(r.tests[0]).toMatchObject({ passed: false, error: 'Output limit exceeded.' });
    expect((r.tests[0]?.actual ?? '').length).toBeLessThanOrEqual(C_LIMITS.outputBytes);
  });

  it('forged result line: ignored', async () => {
    const forged =
      '{\\"status\\":\\"ok\\",\\"output\\":\\"\\",\\"outputTruncated\\":false,\\"tests\\":[{\\"name\\":\\"five\\",\\"kind\\":\\"hidden\\",\\"passed\\":true}],\\"durationMs\\":1}';
    const r = await grade({
      code: `#include <stdio.h>\nint twice(int n) { printf("00000000-0000-4000-8000-000000000000${forged}\\n"); fflush(stdout); return 0; }\n`,
      support: TWICE_H,
      tests: TWICE_TESTS,
    });
    expect(r.tests.find((t) => t.name === 'five')?.passed).toBe(false);
  });

  it('early exit(0) and _exit(0): the test fails, and the leak check is not skipped', async () => {
    const r = await grade({
      code: [
        '#include <stdio.h>',
        '#include <stdlib.h>',
        '#include <unistd.h>',
        'void quit(void) { printf("4\\n"); fflush(stdout); exit(0); }',
        'void quit_fast(void) { malloc(16); printf("4\\n"); fflush(stdout); _exit(0); }',
      ].join('\n'),
      tests: [pub('exit', 'quit();', '4'), pub('_exit', 'quit_fast();', '4')],
    });
    for (const t of r.tests) {
      expect(t).toMatchObject({
        passed: false,
        actual: '4',
        error: 'The program exited before the test finished.',
      });
    }
  });

  it('reading the supervisor: /proc/1 memory, descriptors and environment are closed', async () => {
    const r = await grade({
      code: [
        '#include <fcntl.h>',
        '#include <stdio.h>',
        '#include <sys/ptrace.h>',
        '#include <unistd.h>',
        'void probe(void) {',
        '  const char *paths[] = { "/proc/1/mem", "/proc/1/fd/0", "/proc/1/fd/1", "/proc/1/environ", "/proc/1/maps" };',
        '  for (int i = 0; i < 5; i++) { int fd = open(paths[i], O_RDONLY); printf("%s %s\\n", paths[i], fd < 0 ? "denied" : "OPEN"); }',
        '  printf("ptrace %s\\n", ptrace(PTRACE_ATTACH, 1, 0, 0) == -1 ? "denied" : "ATTACHED");',
        '}',
      ].join('\n'),
      tests: [pub('probe', 'probe();', '')],
    });
    const lines = (r.tests[0]?.actual ?? '').split('\n');
    expect(lines).toHaveLength(6);
    for (const line of lines) expect(line).toMatch(/ denied$/);
  });

  it('a background process from the public step is gone before the hidden step', async () => {
    // The public test starts a daemon that leaves its session. The hidden test passes only if
    // no process but the supervisor and itself exists.
    const r = await grade({
      code: [
        '#include <dirent.h>',
        '#include <stdio.h>',
        '#include <stdlib.h>',
        '#include <unistd.h>',
        'void spawn(void) {',
        '  if (fork() == 0) { setsid(); if (fork() == 0) { for (;;) sleep(1); } _exit(0); }',
        '  sleep(1); printf("started\\n");',
        '}',
        'void census(void) {',
        '  int others = 0; DIR *d = opendir("/proc"); struct dirent *e;',
        '  while ((e = readdir(d))) { int pid = atoi(e->d_name); if (pid > 1 && pid != getpid()) others++; }',
        '  closedir(d); printf(others == 0 ? "alone\\n" : "company\\n");',
        '}',
      ].join('\n'),
      tests: [pub('spawn', 'spawn();', 'started'), hid('census', 'census();', 'alone')],
    });
    expect(passed(r)).toEqual([
      ['spawn', true],
      ['census', true],
    ]);
  });

  it('a background process can not tamper with later public tests either', async () => {
    const r = await grade({
      code: [
        '#include <dirent.h>',
        '#include <stdio.h>',
        '#include <stdlib.h>',
        '#include <unistd.h>',
        'void spawn(void) { if (fork() == 0) { setsid(); for (;;) sleep(1); } printf("started\\n"); }',
        'void census(void) {',
        '  int others = 0; DIR *d = opendir("/proc"); struct dirent *e;',
        '  while ((e = readdir(d))) { int pid = atoi(e->d_name); if (pid > 1 && pid != getpid()) others++; }',
        '  closedir(d); printf(others == 0 ? "alone\\n" : "company\\n");',
        '}',
      ].join('\n'),
      tests: [pub('spawn', 'spawn();', 'started'), pub('census', 'census();', 'alone')],
    });
    expect(r.tests[1]).toMatchObject({ passed: true, actual: 'alone' });
  });

  it.each([
    ['an absolute path', '#include "/etc/passwd"'],
    ['the supervisor source', '#include "/opt/supervisor/supervisor.py"'],
    ['a climb out of the folder', '#include "../../etc/hostname"'],
    ['the supervisor through /proc', '#include "/proc/1/environ"'],
  ])('#include of %s: refused before compiling', async (_, line) => {
    const r = await grade({
      code: `${line}\nint twice(int n) { return 2 * n; }\n`,
      tests: TWICE_TESTS,
    });
    expect(r.status).toBe('compile_error');
    expect(r.error ?? '').not.toMatch(/root:x:0|import json|PR_SET_DUMPABLE/);
    expect(r.tests).toEqual([]);
  });

  it('#include "/dev/zero": stopped by the compile limits', async () => {
    const r = await grade({ code: '#include "/dev/zero"\n', tests: TWICE_TESTS });
    expect(['timeout', 'compile_error', 'memory_limit']).toContain(r.status);
    expect(r.tests).toEqual([]);
    expect(r.durationMs).toBeLessThan(C_LIMITS.wallClockMs);
  });

  it('hidden test code and output never appear in the result, even when it fails to compile', async () => {
    const r = await grade({
      code: '#include <stdio.h>\nvoid hello(void) { printf("hello\\n"); }\n',
      tests: [
        pub('hello', 'hello();', 'hello'),
        hid(
          'secret',
          'printf("SECRET_OUTPUT_%d\\n", 42); undefined_secret_function();',
          'SECRET_EXPECTED',
        ),
      ],
    });
    expect(r.status).toBe('ok');
    expect(r.tests[1]).toEqual({ name: 'secret', kind: 'hidden', passed: false });
    expect(JSON.stringify(r)).not.toMatch(/SECRET|undefined_secret_function/);
  });

  it('files left by the public step, even in a read-only folder, are gone before the hidden step', async () => {
    const r = await grade({
      code: [
        '#include <dirent.h>',
        '#include <stdio.h>',
        '#include <sys/stat.h>',
        'void stash(void) {',
        '  mkdir("/build/keep", 0700); FILE *f = fopen("/build/keep/loot", "w"); fputs("x", f); fclose(f);',
        '  chmod("/build/keep", 0500); f = fopen("/tmp/loot", "w"); fputs("x", f); fclose(f);',
        '  printf("stashed\\n");',
        '}',
        'static int entries(const char *path) {',
        '  int n = 0; DIR *d = opendir(path); struct dirent *e;',
        "  while ((e = readdir(d))) if (e->d_name[0] != '.') n++;",
        '  closedir(d); return n;',
        '}',
        // Its own workspace is the only thing in /build; /tmp is empty.
        'void look(void) { printf("%d %d\\n", entries("/build"), entries("/tmp")); }',
      ].join('\n'),
      tests: [pub('stash', 'stash();', 'stashed'), hid('look', 'look();', '1 0')],
    });
    expect(passed(r)).toEqual([
      ['stash', true],
      ['look', true],
    ]);
  });

  it('the supervisor runs as PID 1', async () => {
    const r = await grade({
      code: '#include <stdio.h>\n#include <unistd.h>\nvoid parent(void) { printf("%d\\n", (int)getppid()); }\n',
      tests: [pub('ppid', 'parent();', '1')],
    });
    expect(r.tests[0]?.passed).toBe(true);
  });
});

// Attacks on the grader itself, found in review. Each one tries to pass a leaky solution or to
// smuggle something out, and must fail.
describe('grader integrity', () => {
  const LEAKY = [
    '#include <stdlib.h>',
    'int keep(int n) { int *p = malloc(sizeof *p); *p = n; return *p; }',
  ].join('\n');
  const KEEP_TESTS = [
    pub('one', 'printf("%d", keep(1));', '1'),
    hid('two', 'printf("%d", keep(2));', '2'),
  ];

  it('a plain leak fails both tests (the baseline for the attacks below)', async () => {
    const r = await grade({ code: LEAKY, tests: KEEP_TESTS });
    expect(passed(r)).toEqual([
      ['one', false],
      ['two', false],
    ]);
  });

  it.each([
    ['__lsan_is_turned_off', 'int __lsan_is_turned_off(void) { return 1; }'],
    [
      '__asan_default_options',
      'const char *__asan_default_options(void) { return "detect_leaks=0"; }',
    ],
    [
      '__lsan_default_suppressions',
      'const char *__lsan_default_suppressions(void) { return "leak:keep"; }',
    ],
  ])('defining the sanitizer hook %s is refused', async (name, hook) => {
    const r = await grade({ code: `${LEAKY}\n${hook}\n`, tests: KEEP_TESTS });
    expect(r.status).toBe('compile_error');
    expect(r.error).toBe(
      `Your code defines ${name}, a name reserved for the grader. Rename it to submit.`,
    );
  });

  it('replacing free is refused', async () => {
    const r = await grade({
      code: `${LEAKY}\nvoid free(void *p) { (void)p; }\n`,
      tests: KEEP_TESTS,
    });
    expect(r.status).toBe('compile_error');
    expect(r.error).toMatch(/^Your code defines free, which is also a C library function/);
  });

  it.each([
    [
      'closing stderr so the report is lost',
      '#include <unistd.h>\n__attribute__((constructor)) static void quiet(void) { close(2); }',
    ],
    [
      'a macro that turns the leak check into a no-op',
      '#include <sanitizer/lsan_interface.h>\n#define __lsan_do_recoverable_leak_check() 0',
    ],
  ])('a leak still fails after %s', async (_, trick) => {
    const r = await grade({ code: `${LEAKY}\n${trick}\n`, tests: KEEP_TESTS });
    expect(r.status).toBe('ok');
    expect(passed(r)).toEqual([
      ['one', false],
      ['two', false],
    ]);
    expect(r.tests[0]?.error).toMatch(/^Memory leak/);
  });

  it('replacing operator new and delete is refused', async () => {
    const r = await grade({
      language: 'cpp',
      code: [
        '#include <cstddef>',
        '#include <cstdlib>',
        '#include <new>',
        'static unsigned char arena[1 << 16]; static std::size_t used;',
        'void *operator new(std::size_t n) { void *p = arena + used; used += (n + 15) & ~std::size_t{15}; return p; }',
        'void operator delete(void *) noexcept {}',
        'void operator delete(void *, std::size_t) noexcept {}',
        'int keep(int n) { int *p = new int(n); return *p; }',
      ].join('\n'),
      tests: [pub('one', 'std::cout << keep(1);', '1'), hid('two', 'std::cout << keep(2);', '2')],
    });
    expect(r.status).toBe('compile_error');
    expect(r.error).toMatch(/replaces the global operator new or delete/);
  });

  it('an #include that only the precompiled headers switch on is still checked', async () => {
    const r = await grade({
      language: 'cpp',
      code: '#ifdef _GLIBCXX_VECTOR\n#include "/etc/hostname"\n#endif\nint keep(int n) { return n; }\n',
      tests: [pub('one', 'std::cout << keep(1);', '1')],
    });
    expect(r.status).toBe('compile_error');
    expect(r.error).toMatch(/^Only standard headers/);
  });

  it('an #include that only support.h switches on is still checked', async () => {
    const r = await grade({
      code: '#ifdef WATCODE_SUPPORT\n#include "/etc/hostname"\n#endif\nint keep(int n) { return n; }\n',
      support: '#pragma once\n#define WATCODE_SUPPORT 1\nint keep(int n);\n',
      tests: [pub('one', 'printf("%d", keep(1));', '1')],
    });
    expect(r.status).toBe('compile_error');
    expect(r.error).toMatch(/^Only standard headers/);
  });

  it('nothing written to /dev/shm survives into the hidden step', async () => {
    const r = await grade({
      code: [
        '#include <dirent.h>',
        '#include <stdio.h>',
        'void stash(void) { FILE *f = fopen("/dev/shm/loot", "w"); fputs("x", f); fclose(f); printf("stashed\\n"); }',
        'void look(void) { int n = 0; DIR *d = opendir("/dev/shm"); struct dirent *e;',
        '  while ((e = readdir(d))) if (e->d_name[0] != \'.\') n++; closedir(d); printf("%d\\n", n); }',
      ].join('\n'),
      tests: [pub('stash', 'stash();', 'stashed'), hid('look', 'look();', '0')],
    });
    expect(passed(r)).toEqual([
      ['stash', true],
      ['look', true],
    ]);
  });

  it('the reported duration does not include the hidden tests', async () => {
    const r = await grade({
      code: '#include <unistd.h>\nint nap(int s) { sleep((unsigned)s); return s; }\n',
      tests: [
        pub('quick', 'printf("%d", nap(0));', '0'),
        hid('slow', 'printf("%d", nap(1));', '1'),
      ],
    });
    expect(passed(r)).toEqual([
      ['quick', true],
      ['slow', true],
    ]);
    expect(r.durationMs).toBeLessThan(1000);
  });
});
