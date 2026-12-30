# Architecture

The diagram is in the [README](../README.md#how-it-works). Step by step:

1. The browser sends the code to `POST /api/runs`, naming a problem (or a language, for the
   playground). The API checks the session cookie (without one it's a guest run, limited per
   address), validates the request, **stores a submission in Postgres**, queues only the
   submission's id in Redis and immediately returns `202`.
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

## Reliability

Workers crash, Docker calls hang and Redis restarts. None of these should leave a student
staring at a spinner, or leave containers running:

| Failure                             | What happens                                                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Too many runs at once               | Each worker runs at most `WORKER_CONCURRENCY` containers. Past `MAX_PENDING_RUNS` queued runs, the API answers `503` with `Retry-After` instead of building an endless backlog  |
| One user floods the queue           | Past `MAX_PENDING_RUNS_PER_USER` unfinished runs, that user gets `429` and nobody else is affected. The count locks the user's row, so simultaneous requests can't slip past it |
| Our side fails (Docker, a DB blip)  | The job is retried up to 3 times with backoff, then the run is marked failed. A student's own failure (timeout, crash) is a result and is never retried                         |
| A Docker call hangs                 | A per-job deadline (wall clock + 30 s) fails the job, freeing the slot for a retry                                                                                              |
| A worker is killed mid-run          | Its job lock lapses after 30 s and another worker runs it again. A job that stalls twice is failed, in case it is what kills workers                                            |
| A worker is stopped (deploy, scale) | It stops taking jobs and finishes the ones it has; compose allows 75 s, and the longest run is 60 s                                                                             |
| A container is abandoned            | Every minute, each worker removes sandbox containers older than any live run could be. Age, not ownership, so replicas never remove each other's live runs                      |
| Guests flood the queue              | An address gets `GUEST_RUNS_PER_HOUR` runs and all guests share 10 unfinished ones. Guest jobs have a lower priority, so runs from accounts go first                            |
| Redis is down                       | The API answers `503` within 3 s instead of hanging, and stores nothing. It reconnects by itself, and jobs already queued are kept                                              |
| Redis loses a job                   | Every minute, a reaper fails submissions stuck in `queued`/`running` for 5+ minutes whose job is gone or dead. Postgres and the queue are checked against each other            |

Each row is tested: the pool tests run the real BullMQ worker against a real Redis
(`apps/worker/test/pool.test.ts`), and the kill-mid-run, shutdown and lost-job cases were also
checked end to end against the full compose stack.

## What the tests cover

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
