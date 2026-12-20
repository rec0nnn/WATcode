# Racket Practice

Practice Racket in your browser, in the HtDP teaching languages (Beginning Student through
Intermediate Student with lambda), and get instant feedback from automated tests. Every
submission runs in a throwaway, locked-down container.

![Racket Practice: the editor and a passing test](docs/screenshot.jpg)

> **Status:** milestone 1 of 6 — the full pipeline works end to end (browser → API → queue →
> worker → sandbox), and every sandbox limit is enforced and tested. Problems, accounts and
> submission history come next. See [Roadmap](#roadmap).

## Quick start

Requires [Docker](https://docs.docker.com/get-docker/) (Docker Desktop on Windows/macOS).

```sh
cp .env.example .env          # optional: defaults work for local use
docker compose up --build
```

Open <http://localhost:8080>, write some Racket, press **Run** (or Ctrl+Enter).

The editor indents like DrRacket: pressing Enter puts the cursor where the Racket style guide
expects it (bodies of `define`/`lambda`/`local` indented 2, `cond` clauses and function
arguments lined up), and **Format Document** (Shift+Alt+F) re-indents the whole program. The
rules are a small, unit-tested module: `apps/web/src/editor/indent.ts`.

## Architecture

```mermaid
flowchart LR
  B[Browser<br/>React + Monaco] -->|HTTP| W[web<br/>nginx]
  W -->|/api| A[api<br/>Fastify]
  A -->|enqueue run| R[(redis<br/>BullMQ)]
  R -->|job| K[worker xN]
  K -->|containers only| P[docker-proxy]
  P --> D{{Docker}}
  D -->|one per run| S[sandbox container<br/>Racket + htdp-lib]
  K -->|result| R
  A -.->|poll result| R
  A --- PG[(postgres)]
```

1. The browser sends the code to `POST /api/runs`. The API validates it, puts a job on a
   Redis queue and immediately returns `202` with a run id.
2. A **worker** takes the job and starts a **fresh sandbox container**, sends the job on its
   stdin and reads one result line from its stdout. The container is always removed afterwards.
3. Inside the container, a trusted **grading harness** (`sandbox/harness/runner.rkt`) runs the
   program at its teaching-language level and runs every `check-expect` with HtDP's own test
   engine, so verdicts, printed values and error messages match DrRacket.
4. The browser polls `GET /api/runs/:id` until the result is ready.

**Why a queue?** Running untrusted code is slow and can be hostile. The queue keeps the API
responsive, absorbs bursts, caps how many runs happen at once, and lets workers scale on their
own (`docker compose up --scale worker=3`).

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

- **Hidden tests never touch disk.** They're sent on stdin and only held in memory, so a
  program can't read them; their expected/actual values are stripped before results are
  stored or returned.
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

```sh
npm install
docker build -t racket-practice-sandbox:dev sandbox   # the sandbox image
docker compose up -d redis postgres docker-proxy       # or run your own Redis
npm run dev:api        # http://localhost:3000
npm run dev:worker     # uses your local Docker
npm run dev:web        # http://localhost:5173 (proxies /api to :3000)
```

### Tests

```sh
npm test                                          # unit tests (no Docker needed)
npm run test:integration --workspace=@rp/runner   # sandbox tests against real containers
npm run lint && npm run format:check && npm run typecheck
```

- **Unit tests** cover the API (with an in-memory queue), result parsing, hidden-test
  redaction, Docker stream demultiplexing, and pin every security flag of the container spec.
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
packages/
  shared/     zod schemas and types shared by every app (the API contract)
  runner/     Docker sandbox driver + its unit and integration tests
sandbox/
  Dockerfile  Racket + htdp-lib image, non-root
  harness/    the trusted grading harness (runner.rkt)
docs/         screenshots and design notes
```

## Roadmap

1. ✅ Monorepo, Docker Compose stack, sandboxed hello world in the browser
2. Problems in the database, problem list and problem pages, per-test results
3. Worker pool hardening and the full limit test suite in CI
4. Accounts (argon2 + session cookies), submission history, 30–50 original problems
5. Polish: loading/error states, rate limiting, logging and metrics
6. Deployment guide (single VPS), full security write-up

All practice problems are original. None are taken from CS 135 assignments, exams or course
notes.
