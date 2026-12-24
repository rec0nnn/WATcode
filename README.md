# WATcode

LeetCode-style practice for the University of Waterloo's core CS courses (CS 135, 136, 246, 240
and 341), in your browser: Racket in the HtDP teaching languages, C99 and C++20. Every problem is
graded by public and hidden tests and worth points on a leaderboard. Every submission
runs in a throwaway, locked-down container.

WATcode is an independent student project. It is not affiliated with or endorsed by the
University of Waterloo. (It started as "Racket Practice", which is why the compose project,
database and packages keep that name.)

![A CS 136 problem page: the statement and examples on the left, a C solution, its passing tests and the points it earned on the right](docs/screenshots/problem-page.png)

> **Status:** 106 of 300 planned problems. CS 135 is complete at 60; CS 136 and CS 246 have 13
> each, CS 240 and CS 341 have 10 each. Course pages, points, overall and per-course leaderboards
> and the Playground all work. See [Roadmap](#roadmap).

## Quick start

Requires [Docker](https://docs.docker.com/get-docker/) (Docker Desktop on Windows/macOS).

```sh
cp .env.example .env          # optional: defaults work for local use
docker compose up --build
```

Open <http://localhost:8080> and create an account (just a username and password: no email).
Pick a problem, write a solution and press **Run** (or Ctrl+Enter). Each problem keeps your
past submissions, and **Open** puts an old one back in the editor. The **Playground** runs any
program in a Racket teaching language, C or C++, without a problem. Drafts are saved in the
browser, so a refresh never loses work. Problems can be read without an account; running code
needs one.

For Racket, the editor indents like DrRacket: pressing Enter puts the cursor where the Racket
style guide expects it (bodies of `define`/`lambda`/`local` indented 2, `cond` clauses and
function arguments lined up), and **Format Document** (Shift+Alt+F) re-indents the whole program. The
rules are a small, unit-tested module: `apps/web/src/editor/indent.ts`. C and C++ get brace
indenting and bracket closing.

Every problem is worth points, and a public leaderboard ranks people by them. Each course has its
own page, where problems can be filtered by one or more topics; **Problems** searches every course
at once. Both can be filtered by difficulty and (when signed in) solved status, searched by title,
and sorted by title, topic, difficulty or points. The filters live in the URL, so a filtered list
can be bookmarked or shared.

![The CS 135 course page: topic chips, search, difficulty and status filters, a sortable table, and a progress card](docs/screenshots/course-page.png)

## Architecture

```mermaid
flowchart LR
  B[Browser<br/>React + Monaco] -->|HTTP| W[web<br/>nginx]
  W -->|/api| A[api<br/>Fastify]
  A -->|1. store submission| PG[(postgres)]
  A -->|2. queue its id| R[(redis<br/>BullMQ)]
  R -->|job| K[worker xN]
  K -->|3. load code + tests,<br/>5. save result| PG
  K -->|containers only| P[docker-proxy]
  P --> D{{Docker}}
  D -->|4. one per run| S[sandbox container<br/>Racket, or gcc/g++]
  M[migrate<br/>runs once] -->|schema + problems/| PG
```

1. The browser sends the code to `POST /api/runs`, naming a problem (or a language, for the
   playground). The API checks the session cookie, validates the request, **stores a submission in
   Postgres**, queues only the submission's id in Redis and immediately returns `202`.
2. A **worker** takes the job, loads the code and the problem's tests (hidden ones too) from
   Postgres and starts a **fresh sandbox container** from the Racket or the C/C++ image.
   It sends the run on the container's stdin and reads one result line from its stdout. The
   container is always removed afterwards.
3. Inside the container, a trusted grader runs the tests. For Racket, the **harness**
   (`sandbox/harness/runner.rkt`) runs the program at its teaching-language level and every test
   with HtDP's own test engine, so verdicts, printed values and error messages match DrRacket.
   For C and C++, the **supervisor** (`sandbox-c/supervisor/supervisor.py`) compiles the program,
   runs each test in its own process and compares what it printed.
4. The worker strips hidden tests down to pass/fail and saves the result with the submission.
5. The browser polls `GET /api/runs/:id` until the result is ready.

**Why Postgres as the source of truth?** The queue job is only a doorbell carrying an id. Hidden
tests and students' code never sit in Redis, results outlive the queue, and submission history
is just a query. Before the API or workers start, a one-shot `migrate` service applies the SQL
migrations and syncs the problem bank into the database.

**Why a queue?** Running untrusted code is slow and can be hostile. The queue keeps the API
responsive, absorbs bursts, caps how many runs happen at once, and lets workers scale on their
own (`docker compose up --scale worker=3`).

### Reliability

Workers crash, Docker calls hang and Redis restarts. None of these should leave a student
staring at a spinner, or leave containers running:

| Failure                             | What happens                                                                                                                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Too many runs at once               | Each worker runs at most `WORKER_CONCURRENCY` containers. Past `MAX_PENDING_RUNS` queued runs, the API answers `503` with `Retry-After` instead of building an endless backlog |
| Our side fails (Docker, a DB blip)  | The job is retried up to 3 times with backoff, then the run is marked failed. A student's own failure (timeout, crash) is a result and is never retried                        |
| A Docker call hangs                 | A per-job deadline (wall clock + 30 s) fails the job, freeing the slot for a retry                                                                                             |
| A worker is killed mid-run          | Its job lock lapses after 30 s and another worker runs it again. A job that stalls twice is failed, in case it is what kills workers                                           |
| A worker is stopped (deploy, scale) | It stops taking jobs and finishes the ones it has; compose allows 75 s, and the longest run is 60 s                                                                            |
| A container is abandoned            | Every minute, each worker removes sandbox containers older than any live run could be. Age, not ownership, so replicas never remove each other's live runs                     |
| Redis loses a job                   | Every minute, a reaper fails submissions stuck in `queued`/`running` for 5+ minutes whose job is gone or dead. Postgres and the queue are checked against each other           |

Each row is tested: the pool tests run the real BullMQ worker against a real Redis
(`apps/worker/test/pool.test.ts`), and the kill-mid-run, shutdown and lost-job cases were also
checked end to end against the full compose stack.

## Problems

The plan is 60 problems for each of the five courses: Racket for CS 135, C99 for CS 136 and C++20
for the rest. Each Racket problem uses the teaching language it is about (no `lambda` before ISL+,
no list abbreviations in BSL). They practise the courses' topics but are never taken from any
course's assignments, exams or notes; some resemble well-known exercises from LeetCode and
elsewhere, written in our own words. The courses, their topics and the target counts live in one
typed module, `packages/shared/src/courses.ts`.

Problems are files in the repo, reviewed like code:

```
problems/<course>/<slug>/
  problem.md     front matter + the description
  starter.<ext>  what the student starts with (.rkt, .c or .cpp, by the course's language)
  solution.<ext> the reference solution: checked in CI, never sent to the browser
  support.h      C and C++ only, optional: given types, helpers and prototypes (shown to students)
  tests.yaml     named tests, each public (shows expected/actual) or hidden (pass/fail only)
  wrong/         believable wrong solutions that the hidden tests must catch
```

A Racket test is one check form. A C or C++ test is code to run and the output it must print
(trailing whitespace is ignored), with optional stdin:

```yaml
- name: removes from the front and the middle
  kind: public
  call: 'struct node *l = remove_all(list_of((int[]){5, 1, 5, 2}, 4), 5); print_list(l); free_list(l);'
  expected: '1 2'
```

CS 136 and CS 246 build with AddressSanitizer, LeakSanitizer and UBSan, so a leak, a double
free or a use after free fails the test with a plain sentence ("Memory leak: 24 bytes were
never freed."). CS 240 and CS 341 build with plain `-O2`.

The front matter of `problem.md`:

```yaml
title: Directions to a key
difficulty: hard
language: isl
topics: [binary-trees, local] # 1 to 3 topics of the course; the first is the primary one
points: 50
order: 4 # position within the primary topic
```

A problem about efficiency also sets `efficiency: true`: a correct but slow solution must time out.

Points are a multiple of 5 inside the band for the difficulty: **easy 10–20, medium 25–45,
hard 50–100**. More points within a band mean more steps, more edge cases, or a tighter
efficiency requirement.

The course and URL slug come from the folder names, and slugs are unique across all courses.
CI loads the whole bank and rejects malformed problems: missing files, unknown courses, topics
from another course, points outside the band, a language from the wrong course, duplicate
slugs or test names, no hidden tests, and checks whose brackets don't balance. CI also **grades
every problem in the real sandbox**. The reference solution must pass every test, and the
starter code must run but fail at least one, so no problem can be solved by just pressing Run.

### Adding a problem

Each course has a `problems/<course>/blueprint.yaml`: a pool of distinct problem ideas with their
topics, difficulty and points. The 60 rows marked `plan: true` are the course, and the rest are
spares. Every problem needs a planned row that matches its front matter; the unit tests check this.

1. Pick an unwritten planned row. `npm run problems:coverage` shows what is written against the
   targets, by course, topic and difficulty.
2. Copy an existing problem's folder and edit its files.
3. Run `npm run problems:check -- --slug <slug>` until it passes. It needs both sandbox images
   (see [Development](#development)).

The next `docker compose up --build` syncs the problem into the database.

`problems:check` is stricter than CI, which doesn't run it. On top of grading the reference
solution and the starter, it requires:

- at least two public and four hidden tests;
- at least one file in `wrong/` (two for a hard problem), each of which runs and is caught by a
  hidden test;
- for an `efficiency` problem, a correct but slow `wrong/slow*` solution, and a reference that
  still passes with a third of the time limit.

| Command                                               | What it does                                                      |
| ----------------------------------------------------- | ----------------------------------------------------------------- |
| `npm run problems:check -- --course cs136`            | Check one course; also `--slug a,b`, `--changed` and `--jobs 4`   |
| `npm run problems:coverage`                           | Written problems against the targets; also `--course cs136`       |
| `npm run problems:show -- --slug <slug>`              | Print only what a student sees, for solving a problem blind       |
| `npm run problems:try -- --slug <slug> --file <path>` | Grade an attempt like a submission; give the file's absolute path |

### Points and the leaderboard

The first time someone solves a problem, a row goes into `solves`, with one primary key per user
and problem. It is written in the same transaction that saves the result, with
`ON CONFLICT DO NOTHING`. A retried job, a second correct answer, or two finishes racing on
different connections still add the points once. Playground runs never score.

A score is the sum of the solved problems' points, computed by query and never stored, so
changing a problem's points corrects every score at once. Ties go to whoever reached the score
first, then to the username. `GET /api/leaderboard?course=&page=` returns the overall board or
one course's, 50 people per page. A signed-in viewer also gets their own row, even when it is
off the page.

![The leaderboard: overall and per-course tabs, with the signed-in user's own row highlighted](docs/screenshots/leaderboard-page.png)

Usernames appear on the board by default, and the sign-up page says so. "On leaderboard" at the
top of the page hides yours (`PATCH /api/me/settings`). Hidden people never appear on anyone
else's board, but they can still see where they would rank.

## Security design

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
- **Postgres enforces its own rules.** CHECK constraints keep every enum-like column
  (state, status, language and so on) valid, whichever code writes to it.
- **Forged results are ignored.** The harness tags its result line with a random per-run nonce
  that the program never sees.
- **The worker never gets the raw Docker socket.** It talks to a filtering proxy that only allows
  container operations (images, volumes, networks, exec, build and system calls all return 403),
  on a network only the worker can reach.
- **The web app** sends a strict Content-Security-Policy; Monaco is bundled, not loaded from a
  CDN. The API never returns internal error details.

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
- **Brute force:** sign-in is limited to 10 attempts a minute per IP, and sign-up to 10 an hour.
  nginx overwrites `X-Forwarded-For` and the API trusts exactly one proxy hop, so the limits can't
  be dodged by sending a fake IP header.
- **No username enumeration:** a wrong password and an unknown username get the same message,
  and an unknown username is still checked against a dummy hash, so they take the same time.

All of this is tested — see below.

## Development

Requires Node 24+ and Docker. The Node services run TypeScript directly (Node's type
stripping); `tsc` is used only for type-checking.

In compose, Redis and Postgres sit on an internal network with no published ports. For local
development, run your own on localhost:

```sh
npm install
docker build -t racket-practice-sandbox:dev sandbox   # the sandbox image
docker build -t racket-practice-sandbox-c:dev sandbox-c   # the C and C++ sandbox image
docker run -d --name rp-redis -p 127.0.0.1:6379:6379 redis:8-alpine
docker run -d --name rp-postgres -p 127.0.0.1:5432:5432 \
  -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=racket_practice postgres:18-alpine
echo "DATABASE_URL=postgres://postgres:dev@localhost:5432/racket_practice" >> .env
npm run start -w @rp/migrate   # apply migrations and load the problem bank
npm run dev:api        # http://localhost:3000
npm run dev:worker     # uses your local Docker
npm run dev:web        # http://localhost:5173 (proxies /api to :3000)
```

Changed `packages/db/src/schema.ts`? Run `npm run generate -w @rp/db` to write the SQL
migration, read it, and commit it.

### Tests

```sh
npm test                                            # unit tests (no Docker needed)
npm run test:integration --workspace=@rp/runner     # sandbox limits, against real containers
npm run test:integration --workspace=@rp/problems   # grade every problem in the sandbox
npm run lint && npm run format:check && npm run typecheck
```

The data-store tests need a throwaway Postgres and the worker-pool tests a throwaway Redis
(each suite is skipped if its variable is unset; CI sets both). The store tests wipe the
database, so they only run against one whose name ends in `_test`:

```sh
docker run --rm -d -p 127.0.0.1:54329:5432 -e POSTGRES_PASSWORD=test \
  -e POSTGRES_DB=racket_practice_test postgres:18-alpine
docker run --rm -d -p 127.0.0.1:63790:6379 redis:8-alpine
export TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:54329/racket_practice_test
export TEST_REDIS_URL=redis://127.0.0.1:63790
npm test
```

- **Unit tests** cover the API routes (with an in-memory store and queue), including sign-up,
  sign-in, sessions, ownership of runs, the CSRF checks and the rate limit, plus problem-bank
  validation, the editor's indentation rules, result parsing, hidden-test redaction and Docker
  stream demultiplexing, and they pin every security flag of the container spec.
- **Store tests** run every query against a real Postgres: syncing the bank, solutions never
  leaving the server, claiming and finishing submissions, finding stuck ones, malformed ids,
  the CHECK constraints, accounts and sessions (expired ones refused), history and solved
  problems, and that one user can never read another's submissions. The solve and leaderboard
  tests cover double solves, retried and concurrent finishes, tie-breaking, paging, hidden
  users and per-course scores. A migration test builds a database with the old migrations and
  old-style data, upgrades it, and checks that every solved mark survives the backfill.
- **Worker pool tests** run the real BullMQ worker against a real Redis: the concurrency cap,
  retries for our failures but never for a student's, the per-job deadline, graceful shutdown
  and the stuck-submission reaper.
- **Integration tests** start real containers. Each hostile case is tested through the harness
  _and_ at the OS level (a shell command run under the exact production container spec):
  infinite loop, memory bomb, fork bomb, network call, writes outside `/tmp`, reading the
  harness, output flood, forged results, and the wall-clock kill. The OS-level suite also
  proves the CPU quota (busy loops are throttled), the memory and swap caps, the open-file
  limit, the empty environment and the PID namespace.

CI (GitHub Actions) runs all of it on every pull request and every push to `main`.

## Repository layout

```
apps/
  web/        React + Vite + Monaco front end, served by nginx
  api/        Fastify REST API
  worker/     BullMQ consumer that runs submissions in the sandbox
  migrate/    one-shot job: database migrations + problem bank sync
packages/
  shared/     zod schemas and types shared by every app (the API contract)
  runner/     Docker sandbox driver + its unit and integration tests
  db/         Drizzle schema, SQL migrations and the data store
  problems/   loads and validates the problem bank
problems/     the problems themselves, one folder each, and a blueprint per course
sandbox/
  Dockerfile  Racket + htdp-lib image, non-root
  harness/    the trusted grading harness (runner.rkt)
sandbox-c/
  Dockerfile  gcc/g++ 14 with sanitizers, precompiled C++ headers, non-root
  supervisor/ the trusted C and C++ grader (supervisor.py) and its unit tests
docs/         screenshots
```

## Roadmap

1. ✅ Monorepo, Docker Compose stack, sandboxed runs in the browser
2. ✅ Problems in the database, problem pages, per-test results
3. ✅ Worker pool hardening and the full limit test suite in CI
4. ✅ Accounts (argon2 + session cookies) and submission history
5. ✅ Five courses, points, solves and the leaderboard
6. ✅ C and C++ sandbox with a trusted grading supervisor
7. ✅ Blueprints, honesty checks and first problems for every course; CS 135 complete
8. The other 194 problems: CS 136, CS 246, CS 240, then CS 341
9. Polish: wider rate limiting, logging and metrics
10. Deployment guide (single VPS), full security write-up
