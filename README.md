# Racket Practice

Practice Racket in your browser, in the HtDP teaching languages (Beginning Student through
Intermediate Student with lambda), and get instant feedback from automated tests. Every
submission runs in a throwaway, locked-down container.

![A problem page: the statement and examples on the left, a solution and its passing tests on the right](docs/screenshot.jpg)

> **Status:** milestone 2 of 6. Students pick a problem, write a solution and get it graded
> against public and hidden tests. Every run is stored in Postgres, and every sandbox limit is
> enforced and tested. Accounts and submission history come next. See [Roadmap](#roadmap).

## Quick start

Requires [Docker](https://docs.docker.com/get-docker/) (Docker Desktop on Windows/macOS).

```sh
cp .env.example .env          # optional: defaults work for local use
docker compose up --build
```

Open <http://localhost:8080>, pick a problem, write a solution and press **Run** (or
Ctrl+Enter). The **Playground** runs any program in any teaching language, without a problem.
Drafts are saved in the browser, so a refresh never loses work.

The editor indents like DrRacket: pressing Enter puts the cursor where the Racket style guide
expects it (bodies of `define`/`lambda`/`local` indented 2, `cond` clauses and function
arguments lined up), and **Format Document** (Shift+Alt+F) re-indents the whole program. The
rules are a small, unit-tested module: `apps/web/src/editor/indent.ts`.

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
  D -->|4. one per run| S[sandbox container<br/>Racket + htdp-lib]
  M[migrate<br/>runs once] -->|schema + problems/| PG
```

1. The browser sends the code to `POST /api/runs`, naming a problem (or a language, for the
   playground). The API validates it, **stores a submission in Postgres**, queues only the
   submission's id in Redis and immediately returns `202`.
2. A **worker** takes the job, loads the code and the problem's tests (hidden ones too) from
   Postgres and starts a **fresh sandbox container**. It sends the run on the container's stdin
   and reads one result line from its stdout. The container is always removed afterwards.
3. Inside the container, a trusted **grading harness** (`sandbox/harness/runner.rkt`) runs the
   program at its teaching-language level and runs every test with HtDP's own test engine, so
   verdicts, printed values and error messages match DrRacket.
4. The worker strips hidden tests down to pass/fail and saves the result with the submission.
5. The browser polls `GET /api/runs/:id` until the result is ready.

**Why Postgres as the source of truth?** The queue job is only a doorbell carrying an id. Hidden
tests and students' code never sit in Redis, results outlive the queue, and submission history
(milestone 4) is a query rather than a new feature. Before the API or workers start, a one-shot
`migrate` service applies the SQL migrations and syncs the problem bank into the database.

**Why a queue?** Running untrusted code is slow and can be hostile. The queue keeps the API
responsive, absorbs bursts, caps how many runs happen at once, and lets workers scale on their
own (`docker compose up --scale worker=3`).

## Problems

Problems are files in the repo, reviewed like code:

```
problems/<topic>/<slug>/
  problem.md     front matter (title, difficulty, language, order) + the description
  starter.rkt    what the student starts with
  solution.rkt   the reference solution: checked in CI, never sent to the browser
  tests.yaml     named tests, each public (shows expected/actual) or hidden (pass/fail only)
```

The topic and URL slug come from the folder names. CI loads the whole bank and rejects
malformed problems: missing files, unknown topics, duplicate slugs or test names, no hidden
tests, and checks whose brackets don't balance. CI also **grades every problem in the real
sandbox**. The reference solution must pass every test, and the starter code must run but fail
at least one, so no problem can be solved by just pressing Run.

To add a problem, copy an existing folder, edit the four files, and run the problem tests
(see [Tests](#tests)). The next `docker compose up --build` syncs it into the database.

## Security design

Every submission is treated as hostile. There are two independent layers, so one mistake
doesn't expose the host.

**Layer 1 — the container** (`packages/runner/src/container-spec.ts`):

| Threat               | Control                                                                 |
| -------------------- | ----------------------------------------------------------------------- |
| Network access       | `--network none`                                                        |
| Writing files        | read-only root filesystem; only a 16 MB `noexec,nosuid` tmpfs at `/tmp` |
| Privilege escalation | non-root uid 10001, all capabilities dropped, `no-new-privileges`       |
| Infinite loops       | 5 s limit in the harness, plus a hard wall-clock kill from the worker   |
| Memory bombs         | 128 MB in the harness; 384 MB cgroup limit with no swap (OOM-kill)      |
| Fork bombs           | `--pids-limit 64`                                                       |
| Output floods        | 64 KB kept by the harness; the worker kills the container past 256 KB   |
| Host access          | no mounts at all — never the Docker socket or a host path               |
| Leftover containers  | every sandbox is labelled; workers remove orphans on startup            |

**Layer 2 — inside Racket**: the harness runs student code in `racket/sandbox`, which denies
file writes, network access and starting processes at the language level. This matters because
the teaching languages are _not_ a security boundary: BSL accepts `(require racket/base)`.

**Other details:**

- **Hidden tests never leave the server.** In the sandbox they're sent on stdin and held only
  in memory, so a program can't read them. Their expected/actual values are stripped before
  results are stored or returned. They never pass through Redis either, since the queue carries
  only a submission id.
- **Run ids can't be guessed.** Submissions get random UUIDs, not counters, so nobody can walk
  through other people's runs by changing the number in the URL.
- **Postgres enforces its own rules.** CHECK constraints keep every enum-like column
  (state, status, language and so on) valid, whichever code writes to it.
- **Forged results are ignored.** The harness tags its result line with a random per-run nonce
  that the program never sees.
- **The worker never gets the raw Docker socket.** It talks to a filtering proxy that only allows
  container operations (images, volumes, networks, exec, build and system calls all return 403),
  on a network only the worker can reach.
- **The web app** sends a strict Content-Security-Policy; Monaco is bundled, not loaded from a
  CDN. The API never returns internal error details.

All of this is tested — see below.

## Development

Requires Node 24+ and Docker. The Node services run TypeScript directly (Node's type
stripping); `tsc` is used only for type-checking.

In compose, Redis and Postgres sit on an internal network with no published ports. For local
development, run your own on localhost:

```sh
npm install
docker build -t racket-practice-sandbox:dev sandbox   # the sandbox image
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

The data-store tests need a throwaway Postgres. They wipe the database, so they only run
against one whose name ends in `_test`:

```sh
docker run --rm -d -p 127.0.0.1:54329:5432 -e POSTGRES_PASSWORD=test \
  -e POSTGRES_DB=racket_practice_test postgres:18-alpine
TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:54329/racket_practice_test npm test -w @rp/db
```

- **Unit tests** cover the API routes (with an in-memory store and queue), problem-bank
  validation, the editor's indentation rules, result parsing, hidden-test redaction and Docker
  stream demultiplexing, and they pin every security flag of the container spec.
- **Store tests** run every query against a real Postgres: syncing the bank, solutions never
  leaving the server, claiming and finishing submissions, malformed ids, and the CHECK
  constraints.
- **Integration tests** start real containers. Each hostile case is tested through the harness
  _and_ at the OS level (a shell command run under the exact production container spec):
  infinite loop, memory bomb, fork bomb, network call, writes outside `/tmp`, reading the
  harness, output flood, forged results, and the wall-clock kill.

CI (GitHub Actions) runs all of it on every push.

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
problems/     the problems themselves, one folder each
sandbox/
  Dockerfile  Racket + htdp-lib image, non-root
  harness/    the trusted grading harness (runner.rkt)
docs/         screenshots and design notes
```

## Roadmap

1. ✅ Monorepo, Docker Compose stack, sandboxed hello world in the browser
2. ✅ Problems in the database, problem list and problem pages, per-test results
3. Worker pool hardening and the full limit test suite in CI
4. Accounts (argon2 + session cookies), submission history, 30–50 original problems
5. Polish: loading/error states, rate limiting, logging and metrics
6. Deployment guide (single VPS), full security write-up

All practice problems are original. None are taken from CS 135 assignments, exams or course
notes.
