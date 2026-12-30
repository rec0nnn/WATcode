# Security design

Every submission is treated as hostile. There are two independent layers, so one mistake
doesn't expose the host.

**Layer 1 — the container** (`packages/runner/src/container-spec.ts`). The numbers are for Racket;
C and C++ get the same controls with the limits described below.

| Threat               | Control                                                                 |
| -------------------- | ----------------------------------------------------------------------- |
| Network access       | `--network none`                                                        |
| Writing files        | read-only root filesystem; only a 16 MB `noexec,nosuid` tmpfs at `/tmp` |
| Privilege escalation | non-root uid 10001, all capabilities dropped, `no-new-privileges`       |
| Infinite loops       | 5 s limit in the harness, plus a hard wall-clock kill from the worker   |
| Hogging the CPU      | `--cpus 1` (cgroup CPU quota; extra work is throttled)                  |
| Memory bombs         | 128 MB in the harness; 384 MB cgroup limit with no swap (OOM-kill)      |
| Fork bombs           | `--pids-limit 64`                                                       |
| Exhausting files     | at most 64 open files and a 16 MB maximum file size (`ulimit`)          |
| Output floods        | 64 KB kept by the harness; the worker kills the container past 256 KB   |
| Host access          | no mounts at all — never the Docker socket or a host path               |
| Seeing other things  | own PID namespace; empty environment, so no worker secrets              |
| Leftover containers  | every sandbox is labelled; workers sweep abandoned ones every minute    |

**Layer 2 — inside Racket**: the harness runs student code in `racket/sandbox`, which denies
file writes, network access and starting processes at the language level. This matters because
the teaching languages are _not_ a security boundary: BSL accepts `(require racket/base)`.

**C and C++** (`sandbox-c/`) run native code, so there is no language-level layer; the
container is the boundary, and the grader is designed for a program that reads anything it can
reach. The container spec is the Racket one plus a single extra tmpfs, `/build` (64 MB, owned by
the sandbox user), where compiled programs may run; `/tmp` stays `noexec`. Limits come from
measurements: a typical C++20 compile with sanitizers peaks near 150 MB and 1 s (0.65 s with
the precompiled headers), so the container gets 1 GB and 60 s while each test process gets
256 MB and 2 s of CPU of its own.

A trusted supervisor (`sandbox-c/supervisor/supervisor.py`) runs as PID 1:

- It makes itself non-dumpable, so a student process can't read its memory, and keeps the
  expected outputs and the nonce only there. Tests never see what they're compared with.
- It compiles the student's file alone first (that output is safe to show), refusing `#include`s
  from outside the build folder and system headers, and refusing a `main` (that's what the
  Playground is for).
- Each test runs in its own process, with its own CPU, memory, file-size and output limits. A
  per-run secret marker, printed only after the test and the leak check finish, shows the test
  ran to the end: an early `exit(0)` or `_exit` fails instead of skipping the leak check.
- The test driver is two translation units: the student's file with the tests, and a `main`
  the student's macros can't reach. `main` runs the leak check and then prints one half of the
  secret for "finished, no leaks" or the other for "finished, leaked", so a lost or silenced
  leak report still fails the test.
- A submission may not define sanitizer hooks (`__lsan_is_turned_off`,
  `__asan_default_options`, ...), C library functions such as `free`, or the global
  `operator new` and `delete`: each would take memory out of the checker's sight.
- The `#include` check runs with exactly the flags of the compile it guards (precompiled
  headers and `support.h` first), so a conditional include can't slip past it.
- After each test, every other process in the container is killed. After the public tests, the
  build folder and `/tmp` are wiped, and only then is the hidden tests' driver written. Nothing
  from the hidden step (compiler output, stdout, stderr) is ever returned: just pass or fail.

`packages/runner/test/integration/c-*.test.ts` attacks it for real: loops in the program and
in the compiler, memory and fork bombs, network, writes outside the allowed mounts, output
floods, forged result lines, early exits, reading `/proc/1`, background processes waiting for
the hidden tests, leftover files, and `#include` of files outside the build folder. A review
that attacked the grader itself added more: sanitizer hooks, a closed stderr, macros aimed at
the leak check, replaced `free` and `operator new`, includes switched on by the precompiled
headers or `support.h`, `/dev/shm`, and timing. The reported duration stops when the public
tests do, so it says nothing about the hidden ones.

One limit is inherent to running sanitizers inside the program: a submission written to attack
the grader can read its own completion secret and exit early, skipping the leak check. It still
needs the right output for every hidden test, so at most a leaky but otherwise correct solution
gets through; it can't learn or pass anything else.

**Other details:**

- **Hidden tests never leave the server.** In the sandbox they're sent on stdin and held only
  in memory, so a program can't read them. Their expected/actual values are stripped before
  results are stored or returned. They never pass through Redis either, since the queue carries
  only a submission id.
- **Run ids can't be guessed.** Submissions get random UUIDs, not counters, so nobody can walk
  through other people's runs by changing the number in the URL. Every query also filters by
  the signed-in user, and someone else's run answers 404, exactly like one that doesn't exist.
  A guest run belongs to nobody: its result, never its code, is shown to whoever has the id.
- **Postgres enforces its own rules.** CHECK constraints keep every enum-like column
  (state, status, language and so on) valid, whichever code writes to it.
- **Forged results are ignored.** The harness tags its result line with a random per-run nonce
  that the program never sees.
- **The worker never gets the raw Docker socket.** It talks to a filtering proxy that only allows
  container operations (images, volumes, networks, exec, build and system calls all return 403),
  on a network only the worker can reach.
- **The web app** sends a strict Content-Security-Policy; Monaco is bundled, not loaded from a
  CDN. The API never returns internal error details.

**Guest runs** (`apps/api/src/routes/runs.ts`): people without an account may run code, in the same
sandbox and with the same limits as everyone else.

- Each IP address gets `GUEST_RUNS_PER_HOUR` (5 by default, 0 turns them off), counted before a run
  is stored, so a burst can't get past it. The counts are in memory and restart with the API.
- At most 10 guest runs, from everyone together, may be unfinished at once, and they wait behind the
  runs of people with accounts. Someone with many addresses can shut out other guests, but adds at
  most the run already in a slot to anyone else's wait.
- They earn no points and have no history. A request with an ended session is refused, not run as a
  guest, so nobody loses a solve without knowing.

**Accounts** (`apps/api/src/auth.ts`, `routes/auth.ts`):

- **Passwords are hashed with argon2id** at OWASP's parameters (19 MiB, 2 passes): slow and
  memory-hard, so a leaked hash is expensive to crack even on GPUs. Only a username and the
  hash are stored: no email or other personal data.
- **Sessions are random 256-bit tokens** in an `HttpOnly`, `SameSite=Lax` cookie (and `Secure`
  over HTTPS). The database holds only each token's SHA-256, so a leaked sessions table can't
  be used to sign in. Signing out deletes the session on the server, not just the cookie.
- **CSRF:** the cookie isn't sent on cross-site POSTs, the API refuses state-changing requests
  whose `Origin` (or `Sec-Fetch-Site`) is another site, and it accepts only JSON bodies, which an
  HTML form on another site can't send.
- **Brute force:** each IP address gets 10 failed sign-ins a minute for one account, and 60 across
  all accounts. Only failures count, and only against that address, so a class sharing a campus
  address isn't blocked and nobody can be locked out from elsewhere. New accounts are limited to
  `MAX_SIGNUPS_PER_HOUR` per address (60 by default). An IPv6 /64 network counts as one address.
  nginx overwrites `X-Forwarded-For` and the API trusts exactly one proxy hop, so the limits can't
  be dodged by sending a fake IP header. In production Caddy sits in front and does the same, and
  nginx, which only Caddy can reach, takes the address from it.
- **No username enumeration:** a wrong password and an unknown username get the same message,
  and an unknown username is still checked against a dummy hash, so they take the same time.

All of this is tested: see [What the tests cover](architecture.md#what-the-tests-cover).
