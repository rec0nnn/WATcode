# CLAUDE.md

Racket Practice is becoming **WATcode**, LeetCode-style practice for UW CS courses. The build
brief, its design and the phase plan live in [`docs/watcode-prompt.md`](docs/watcode-prompt.md).
Read it and `README.md` before starting a phase. Do one phase per session.

## Commands

```sh
npm ci                                              # install (npm workspaces)
npm run lint && npm run format:check && npm run typecheck && npm test   # the gate, part 1
npm run build --workspace=@rp/web                   # the gate, part 2
npm run test:integration --workspace=@rp/runner     # sandbox limits, real containers
npm run test:integration --workspace=@rp/problems   # grade every problem in the sandbox
npm run generate -w @rp/db                          # SQL migration from schema.ts changes
docker compose up --build                           # the whole stack on http://localhost:8080
```

Integration tests need both sandbox images: `docker build -t racket-practice-sandbox:dev sandbox`
and `docker build -t racket-practice-sandbox-c:dev sandbox-c` (its build runs the supervisor's
unit tests). After changing `sandbox-c/`, rebuild before running the C tests.

Never pipe a check through `tail` or `head` before deciding it passed: the exit code is lost.
Prettier rewrites YAML to single quotes, so run `npm run format` after generating files.

## Throwaway test services

Store and worker-pool tests **skip silently** unless both variables are set. Always set them, so
those tests really run:

```sh
docker run --rm -d --name rp-test-pg -p 127.0.0.1:54329:5432 -e POSTGRES_PASSWORD=test \
  -e POSTGRES_DB=racket_practice_test postgres:18-alpine
docker run --rm -d --name rp-test-redis -p 127.0.0.1:63790:6379 redis:8-alpine
export TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:54329/racket_practice_test
export TEST_REDIS_URL=redis://127.0.0.1:63790
```

The store tests wipe their database and refuse one whose name doesn't end in `_test`.

## Rules for all work

1. **Relevant problems, no course material.** Problems may resemble well-known LeetCode or online
   exercises, as long as they fit the course's topics; write the statement in your own words, never
   paste it. Never copy, paraphrase or reskin UW course assignments, exams, slides, notes or
   tutorials (academic integrity). Course pages give topic names and scope, nothing else.
2. **Never weaken the sandbox**, and never edit a test to make it pass. Security tests change only
   when the design requires it, and the new test must be at least as strict.
3. **Hidden tests and reference solutions never reach the browser**, Redis, logs or error messages.
4. **Keep user data.** Accounts, submissions, solves, problem slugs and drafts survive every change.
   Never rename: the compose project `racket-practice`, its volumes, the `racket_practice`
   database, the `rp:` localStorage prefix, the `@rp/*` package scope, the sandbox label.
5. **Match the code around you**: strict TypeScript, zod at boundaries, pure functions with unit
   tests, comments that explain why.
6. **Done means shown**: report the commands you ran and their real output. If something could not
   run (Docker off, say), say so.
7. One branch per phase, small commits, pushed to GitHub as you go. Branch names describe the work
   and never name a phase. Don't merge, deploy or change repo settings unless asked.
8. Decide small things yourself and list them at the end. Stop at a **STOP** line in the brief, or
   before anything that would lose data or change the design.

## Commits

Conventional and short, one line: `feat(db): solves table and leaderboard query`. Never mention a
phase or milestone. No co-author or "generated with" lines.

## Where things are

- `packages/shared`: types and constants shared by everything (courses, topics, points, languages).
- `packages/problems`: loads and validates `problems/<course>/<slug>/`.
- `packages/db`: Drizzle schema, migrations (`drizzle/`), sync of the bank, and the store.
- `packages/runner`: the Docker sandbox. `sandbox/` holds the Racket image, `sandbox-c/` the C
  and C++ image and its trusted supervisor (`supervisor.py`, PID 1 in the container).
- `apps/api` (Fastify), `apps/worker` (BullMQ), `apps/migrate`, `apps/web` (React + Monaco).
