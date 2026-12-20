/**
 * Worker process: takes run jobs off the Redis queue and executes each one in a fresh sandbox
 * container. Run several replicas to scale; each handles WORKER_CONCURRENCY jobs at a time.
 *
 * Docker access comes from DOCKER_HOST (in docker compose: a filtering socket proxy, never the
 * raw Docker socket). dockerode reads DOCKER_HOST itself.
 */
import Docker from 'dockerode';
import { Worker } from 'bullmq';
import { pino } from 'pino';
import { RUN_QUEUE, type RunJobData, type RunResult } from '@rp/shared';
import { removeOrphanSandboxes, runInSandbox } from '@rp/runner';
import { loadConfig } from './config.ts';

const config = loadConfig();
const log = pino({ level: config.LOG_LEVEL, base: { service: 'worker' } });
const docker = new Docker();

// Containers left over from a previous crash would otherwise run (and use resources) forever.
const removed = await removeOrphanSandboxes(docker);
if (removed > 0) log.warn({ removed }, 'removed orphaned sandbox containers');

const worker = new Worker<RunJobData, RunResult>(
  RUN_QUEUE,
  async (job) => {
    const result = await runInSandbox(
      { language: job.data.language, code: job.data.code, tests: [] },
      { docker, image: config.SANDBOX_IMAGE },
    );
    log.info(
      { jobId: job.id, language: job.data.language, status: result.status, ms: result.durationMs },
      'run finished',
    );
    return result;
  },
  {
    connection: { url: config.REDIS_URL },
    concurrency: config.WORKER_CONCURRENCY,
  },
);

worker.on('failed', (job, err) => {
  // runInSandbox turns student-caused problems into results, so a failed job means something
  // went wrong on our side (e.g. Docker unavailable).
  log.error({ jobId: job?.id, err }, 'run job failed');
});
worker.on('ready', () => {
  log.info({ concurrency: config.WORKER_CONCURRENCY, image: config.SANDBOX_IMAGE }, 'ready');
});

// On shutdown, stop taking jobs and let running ones finish, so no container is abandoned.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    log.info({ signal }, 'shutting down');
    void worker.close().then(() => process.exit(0));
  });
}
