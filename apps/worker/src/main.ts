/**
 * Worker process: takes run jobs off the Redis queue and executes each one in a fresh sandbox
 * container. Run several replicas to scale; each handles WORKER_CONCURRENCY jobs at a time.
 *
 * A job carries only a submission id. The worker loads the code and the problem's tests
 * (hidden ones included) from Postgres, runs them, and writes the redacted result back.
 *
 * Docker access comes from DOCKER_HOST (in docker compose: a filtering socket proxy, never the
 * raw Docker socket). dockerode reads DOCKER_HOST itself.
 */
import Docker from 'dockerode';
import { Worker } from 'bullmq';
import { pino } from 'pino';
import { createDb, createStore } from '@rp/db';
import { RUN_QUEUE, type RunJobData } from '@rp/shared';
import { removeOrphanSandboxes, runInSandbox } from '@rp/runner';
import { loadConfig } from './config.ts';

const config = loadConfig();
const log = pino({ level: config.LOG_LEVEL, base: { service: 'worker' } });
const docker = new Docker();
const { db, close: closeDb } = createDb(config.DATABASE_URL, {
  max: config.WORKER_CONCURRENCY + 1,
});
const store = createStore(db);

// Containers left over from a previous crash would otherwise run (and use resources) forever.
const removed = await removeOrphanSandboxes(docker);
if (removed > 0) log.warn({ removed }, 'removed orphaned sandbox containers');

const worker = new Worker<RunJobData>(
  RUN_QUEUE,
  async (job) => {
    const { submissionId } = job.data;
    const submission = await store.claimSubmission(submissionId);
    if (!submission) {
      log.warn({ submissionId }, 'submission not found or already finished; skipping');
      return;
    }

    const result = await runInSandbox(
      { language: submission.language, code: submission.code, tests: submission.tests },
      { docker, image: config.SANDBOX_IMAGE },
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
  },
  {
    connection: { url: config.REDIS_URL },
    concurrency: config.WORKER_CONCURRENCY,
  },
);

worker.on('failed', (job, err) => {
  // runInSandbox turns student-caused problems into results, so a failed job means something
  // went wrong on our side (e.g. Docker unavailable). Tell the student instead of leaving the
  // run "running" forever.
  log.error({ submissionId: job?.data.submissionId, err }, 'run job failed');
  if (job) {
    store.markFailed(job.data.submissionId).catch((markErr: unknown) => {
      log.error({ err: markErr }, 'could not mark submission failed');
    });
  }
});
worker.on('ready', () => {
  log.info({ concurrency: config.WORKER_CONCURRENCY, image: config.SANDBOX_IMAGE }, 'ready');
});

// On shutdown, stop taking jobs and let running ones finish, so no container is abandoned.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    log.info({ signal }, 'shutting down');
    void worker
      .close()
      .then(() => closeDb())
      .then(() => process.exit(0));
  });
}
