# WATcode

[![CI](https://github.com/rec0nnn/WATcode/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/rec0nnn/WATcode/actions/workflows/ci.yml)

[Live Site](https://watcode.reconchen.ca/)

LeetCode-style practice for the University of Waterloo's core CS courses, in your browser. Every
submission is graded by public and hidden tests in a throwaway, locked-down container, and solved
problems earn points on a leaderboard.

![A CS 136 problem page: the statement and examples on the left, a C solution, its passing tests and the points it earned on the right](docs/screenshots/problem-page.png)

| Course | Language                | Problems |
| ------ | ----------------------- | -------- |
| CS 135 | Racket (HtDP languages) | 60 / 60  |
| CS 136 | C99                     | 60 / 60  |
| CS 246 | C++20                   | 13 / 60  |
| CS 240 | C++20                   | 10 / 60  |
| CS 341 | C++20                   | 10 / 60  |

WATcode is an independent student project, not affiliated with or endorsed by the University of
Waterloo. No problem is taken from UW assignments, exams or notes; some resemble well-known
exercises, written in our own words. It started as "Racket Practice", so the compose project,
database and packages keep that name.

## Quick start

The only requirement is [Docker](https://docs.docker.com/get-docker/) with Compose.

```sh
cp .env.example .env          # optional: defaults work for local use
docker compose up --build
```

Open <http://localhost:8080>, create an account (username and password, no email), pick a problem
and press **Run** (or Ctrl+Enter). `docker compose down` stops everything and keeps the data.

Settings such as the port, the database password and the number of runs at once are listed in
[`.env.example`](.env.example). To run a public server with HTTPS and backups, see
[docs/deployment.md](docs/deployment.md).

## Features

- Course pages with search, sorting, and filters by topic, difficulty and solved status
- Per-test results, submission history, and drafts saved in the browser for each account
- An editor that indents Racket like DrRacket, with brace indenting for C and C++
- Memory-leak and undefined-behaviour checks for CS 136 and CS 246
- Overall and per-course leaderboards, with an option to hide your name
- A Playground for running any Racket, C or C++ program

![The CS 135 course page: topic chips, search, difficulty and status filters, a sortable table, and a progress card](docs/screenshots/course-page.png)

## How it works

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

The API stores a submission in Postgres, queues its id and returns at once. A worker picks up the
id, starts a fresh container, sends the code and tests to it on stdin and reads one result back.
The browser polls until the result is saved.

It is a TypeScript monorepo (npm workspaces): React and Monaco, Fastify, BullMQ, Drizzle, and zod at
the boundaries. The two graders are written in Racket and Python.

### Design decisions

- **Postgres is the source of truth, and Redis only carries ids.** Code and hidden tests never sit
  in the queue, and a lost job can be found by comparing the two.
- **Only our failures are retried.** A Docker or database error is tried up to 3 times. A student's
  timeout or crash is a result. If a worker dies mid-run, another one picks the job up.
- **Points can't be counted twice.** A solve is one row per user and problem, written in the same
  transaction as the result. Scores are computed by query, never stored.
- **Each language family has its own grader.** Racket runs under HtDP's own test engine, so results
  and error messages match DrRacket. C and C++ run under a supervisor that gives each test its own
  process; CS 136 and CS 246 also get AddressSanitizer, LeakSanitizer and UBSan.

More in [docs/architecture.md](docs/architecture.md), including every failure case and what the
tests cover.

### Security

Every submission is treated as hostile code:

- Its container has no network, no mounts, no capabilities, a non-root user and a read-only root
  filesystem, with limits on time, CPU, memory, processes, files and output.
- The worker reaches Docker through a filtering proxy that only allows container operations.
- Hidden tests come back as pass or fail only. They and the reference solutions are never sent to
  the browser. For C and C++, expected output stays in the supervisor's memory, where the
  student's program can't read it.

The integration tests attack this in real containers with fork bombs, memory bombs, forged results
and more. One limit is known: a C or C++ submission written to attack the grader can skip its own
leak check, though it still needs the right output. The full design is in
[docs/security.md](docs/security.md).

## Problems

Problems are files, reviewed like code:

```
problems/<course>/<slug>/
  problem.md     title, difficulty, topics and points, then the statement
  starter.<ext>  what the student starts with
  solution.<ext> the reference solution
  support.h      C and C++ only, optional: given types and helpers
  tests.yaml     public and hidden tests
  wrong/         believable wrong solutions that the hidden tests must catch
```

CI grades every problem in the real sandbox: the solution must pass, and the starter must run but
fail. To add one, pick an unwritten idea from the course's `blueprint.yaml`, copy an existing folder
and run `npm run problems:check -- --slug <slug>`. The formats, points and checks are in
[docs/problems.md](docs/problems.md).

## Development

Requires Node 24+ and Docker. Node runs the TypeScript directly, so the services have no build
step. Redis and Postgres have no published ports in compose, so run your own:

```sh
npm install
docker build -t racket-practice-sandbox:dev sandbox   # the sandbox image
docker build -t racket-practice-sandbox-c:dev sandbox-c   # the C and C++ sandbox image
docker run -d --name rp-redis -p 127.0.0.1:6379:6379 redis:8-alpine
docker run -d --name rp-postgres -p 127.0.0.1:5432:5432 \
  -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=racket_practice postgres:18-alpine
echo "DATABASE_URL=postgres://postgres:dev@localhost:5432/racket_practice" >> .env
npm run start -w @rp/migrate   # apply migrations and load the problem bank
```

Then start each of these in its own terminal:

```sh
npm run dev:api        # http://localhost:3000
npm run dev:worker     # uses your local Docker
npm run dev:web        # http://localhost:5173 (proxies /api to :3000)
```

After changing `packages/db/src/schema.ts`, run `npm run generate -w @rp/db` and commit the
migration.

### Tests

```sh
npm run lint && npm run format:check && npm run typecheck
npm test                                            # unit tests
npm run test:integration --workspace=@rp/runner     # sandbox limits, in real containers
npm run test:integration --workspace=@rp/problems   # grade every problem in the sandbox
npm run problems:check -- --course cs136            # stricter checks on a course's problems
```

The integration tests need both sandbox images. The store and worker-pool tests are **skipped
silently** unless these variables are set. The store tests wipe their database, so its name must end
in `_test`:

```sh
docker run --rm -d -p 127.0.0.1:54329:5432 -e POSTGRES_PASSWORD=test \
  -e POSTGRES_DB=racket_practice_test postgres:18-alpine
docker run --rm -d -p 127.0.0.1:63790:6379 redis:8-alpine
export TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:54329/racket_practice_test
export TEST_REDIS_URL=redis://127.0.0.1:63790
```

CI runs all of this except `problems:check` on every pull request and push to `main`.

## Repository layout

```
apps/
  web/        React front end, served by nginx
  api/        Fastify REST API
  worker/     runs submissions in the sandbox
  migrate/    one-shot job: database migrations and problem bank sync
packages/
  shared/     types and schemas shared by every app, plus the courses and topics
  runner/     Docker sandbox driver and the hostile-code tests
  db/         Drizzle schema, SQL migrations and queries
  problems/   loads, validates and checks the problem bank
problems/     the problems, and a blueprint of ideas per course
sandbox/      Racket image and grading harness
sandbox-c/    C and C++ image and grading supervisor
deploy/       HTTPS, backup and restore files for a public server
docs/         design notes and screenshots
```

## Roadmap

- The other 147 problems: CS 246, CS 240, then CS 341
- Metrics and alerting
