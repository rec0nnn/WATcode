# WATcode

LeetCode-style practice for the University of Waterloo's core CS courses, in your browser. Every
submission is graded by public and hidden tests in a throwaway, locked-down container, and solved
problems earn points on a leaderboard.

![A CS 136 problem page: the statement and examples on the left, a C solution, its passing tests and the points it earned on the right](docs/screenshots/problem-page.png)

| Course | Language                | Problems |
| ------ | ----------------------- | -------- |
| CS 135 | Racket (HtDP languages) | 60 / 60  |
| CS 136 | C99                     | 13 / 60  |
| CS 246 | C++20                   | 13 / 60  |
| CS 240 | C++20                   | 10 / 60  |
| CS 341 | C++20                   | 10 / 60  |

WATcode is an independent student project, not affiliated with or endorsed by the University of
Waterloo. No problem is taken from UW assignments, exams or notes; some resemble well-known
exercises, written in our own words. It started as "Racket Practice", so the compose project,
database and packages keep that name.

## Quick start

Requires [Docker](https://docs.docker.com/get-docker/).

```sh
cp .env.example .env          # optional: defaults work for local use
docker compose up --build
```

Open <http://localhost:8080>, create an account (username and password, no email), pick a problem
and press **Run** (or Ctrl+Enter).

## Features

- Course pages with search, sorting, and filters by topic, difficulty and solved status
- Per-test results, submission history, and drafts saved in the browser
- An editor that indents Racket like DrRacket, with brace indenting for C and C++
- Memory-leak and undefined-behaviour checks for CS 136 and CS 246
- Overall and per-course leaderboards, with an option to hide your name
- A Playground for running any Racket, C or C++ program

![The CS 135 course page: topic chips, search, difficulty and status filters, a sortable table, and a progress card](docs/screenshots/course-page.png)

![The leaderboard: overall and per-course tabs, with the signed-in user's own row highlighted](docs/screenshots/leaderboard-page.png)

## How it works

The API stores each submission in Postgres and queues only its id. A worker runs the code in a
fresh container with no network, a read-only filesystem, no privileges and hard limits on time,
memory and processes. Hidden tests and reference solutions never reach the browser.

- [Architecture](docs/architecture.md): diagram, the life of a submission, failure handling, tests
- [Security](docs/security.md): the sandbox, the graders and accounts
- [Problems](docs/problems.md): file formats, adding a problem, points and the leaderboard

## Development

Requires Node 24+ and Docker. Redis and Postgres have no published ports in compose, so run your
own:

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

The store and worker-pool tests are skipped unless these are set. The store tests wipe their
database, so its name must end in `_test`:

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
docs/         design notes and screenshots
```

## Roadmap

- The other 194 problems: CS 136, CS 246, CS 240, then CS 341
- Wider rate limiting, logging and metrics
- A deployment guide for a single VPS
