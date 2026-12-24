/**
 * The worker pool: a BullMQ worker that takes run jobs off the queue and grades each one in a
 * fresh sandbox container.
 *
 * Everything it talks to is passed in, so the tests can run it against a real Redis with a fake
 * store and a fake sandbox, and check the pool's behaviour (concurrency cap, retries, deadlines,
 * graceful shutdown) without Docker or Postgres.
 */
import { Worker, type ConnectionOptions } from 'bullmq';
import type { Logger } from 'pino';
import type { WorkerStore } from '@rp/db';
import type { SandboxJob } from '@rp/runner';
import {
  buildProfile,
  RUN_JOB_OPTIONS,
  RUN_QUEUE,
  type RunJobData,
  type RunResult,
} from '@rp/shared';

export interface RunWorkerDeps {
  connection: ConnectionOptions;
  store: WorkerStore;
  /** Grades one submission. In production: runInSandbox with the worker's Docker client. */
  runSandbox: (job: SandboxJob) => Promise<RunResult>;
  /** Runs this process handles at once. Each one is a container, so this caps host load. */
  concurrency: number;
  /**
   * Deadline for one job, end to end. The sandbox kills a container at its own wall-clock
   * limit, so this only fires when something on our side hangs (e.g. a Docker call that never
   * answers). The job then fails and is retried instead of holding a slot forever.
   */
  jobTimeoutMs: number;
  log: Logger;
  /** Tests use their own queue so they can't interfere with each other. */
  queueName?: string;
}

export class JobTimeoutError extends Error {
  constructor(ms: number) {
    super(`run did not finish within ${ms} ms`);
    this.name = 'JobTimeoutError';
  }
}

/** Resolve or reject with `promise`, or reject with JobTimeoutError after `ms`. */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new JobTimeoutError(ms));
    }, ms);
  });
  return Promise.race([promise, deadline]).finally(() => {
    clearTimeout(timer);
  });
}

/** Has this job used up its retries? Only then is the student told their run failed. */
export function isFinalAttempt(job: { attemptsMade: number; opts: { attempts?: number } }) {
  return job.attemptsMade >= (job.opts.attempts ?? RUN_JOB_OPTIONS.attempts);
}

/** Grade one submission: claim it, run it, save the result. Throws only for our own failures. */
export async function processRun(
  submissionId: string,
  deps: Pick<RunWorkerDeps, 'store' | 'runSandbox' | 'jobTimeoutMs' | 'log'>,
): Promise<void> {
  const { store, log } = deps;
  const submission = await store.claimSubmission(submissionId);
  if (!submission) {
    // Already finished or failed (e.g. a duplicate delivery after a stall), or deleted.
    log.warn({ submissionId }, 'submission not found or already finished; skipping');
    return;
  }

  const result = await withTimeout(
    deps.runSandbox({
      language: submission.language,
      code: submission.code,
      tests: submission.tests,
      support: submission.support,
      // C and C++ are built the way the problem's course builds them; Playground runs are
      // always checked. The Racket harness ignores both.
      profile: buildProfile(submission.course),
    }),
    deps.jobTimeoutMs,
  );
  await store.finishSubmission(submission, result);
  log.info(
    {
      submissionId,
      problemId: submission.problemId,
      language: submission.language,
      status: result.status,
      passed: result.tests.filter((t) => t.passed).length,
      tests: result.tests.length,
      ms: result.durationMs,
    },
    'run finished',
  );
}

export function createRunWorker(deps: RunWorkerDeps): Worker<RunJobData> {
  const { log, store } = deps;
  const worker = new Worker<RunJobData>(
    deps.queueName ?? RUN_QUEUE,
    (job) => processRun(job.data.submissionId, deps),
    {
      connection: deps.connection,
      concurrency: deps.concurrency,
      // The lock says "a worker is on this job" and is renewed every lockDuration/2 while the
      // process is alive. If the process dies, the lock lapses, the job counts as stalled, and
      // another worker picks it up (claimSubmission accepts 'running' for exactly this case).
      lockDuration: 30_000,
      // A job that stalls twice is failed rather than handed out again: it may be what keeps
      // killing workers.
      maxStalledCount: 1,
    },
  );

  worker.on('failed', (job, err) => {
    if (!job) return;
    const submissionId = job.data.submissionId;
    if (!isFinalAttempt(job)) {
      log.warn({ submissionId, err, attempt: job.attemptsMade }, 'run job failed; will retry');
      return;
    }
    // Out of retries. Tell the student instead of leaving the run "running" forever.
    log.error({ submissionId, err }, 'run job failed');
    store.markFailed(submissionId).catch((markErr: unknown) => {
      // The reaper will find it on its next pass.
      log.error({ submissionId, err: markErr }, 'could not mark submission failed');
    });
  });
  worker.on('error', (err) => {
    // Connection problems with Redis. BullMQ reconnects by itself; this just records them.
    log.error({ err }, 'worker error');
  });

  return worker;
}
