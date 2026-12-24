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
import { Queue } from 'bullmq';
import { pino } from 'pino';
import { createDb, createStore } from '@rp/db';
import { MAX_WALL_CLOCK_MS, orphanAgeMs, removeOrphanSandboxes, runInSandbox } from '@rp/runner';
import { RUN_QUEUE, type RunJobData } from '@rp/shared';
import { loadConfig } from './config.ts';
import { every, reapStuckSubmissions } from './maintenance.ts';
import { createRunWorker } from './run-worker.ts';

const config = loadConfig();
const log = pino({ level: config.LOG_LEVEL, base: { service: 'worker' } });
const docker = new Docker();
const { db, close: closeDb } = createDb(config.DATABASE_URL, {
  // One connection per concurrent run, plus one for maintenance.
  max: config.WORKER_CONCURRENCY + 1,
});
const store = createStore(db);
const connection = { url: config.REDIS_URL };

// Fail fast with a clear message if Docker (the proxy) is unreachable, instead of failing
// every job later.
await docker.ping();

// A job that ends at the wall clock has a little time to report; anything far past that is hung.
// C and C++ runs have the longest wall clock, so every job gets that much.
const jobTimeoutMs = MAX_WALL_CLOCK_MS + 30_000;

const worker = createRunWorker({
  connection,
  store,
  runSandbox: (job) =>
    runInSandbox(job, { docker, image: config.SANDBOX_IMAGE, cImage: config.SANDBOX_C_IMAGE }),
  concurrency: config.WORKER_CONCURRENCY,
  jobTimeoutMs,
  log,
});
worker.on('ready', () => {
  log.info(
    {
      concurrency: config.WORKER_CONCURRENCY,
      image: config.SANDBOX_IMAGE,
      cImage: config.SANDBOX_C_IMAGE,
    },
    'ready',
  );
});

// Read-only use of the queue: the reaper asks it whether a submission still has a live job.
const queue = new Queue<RunJobData>(RUN_QUEUE, { connection });

const stopMaintenance = every(
  config.MAINTENANCE_INTERVAL_MS,
  async () => {
    const removed = await removeOrphanSandboxes(docker, orphanAgeMs());
    if (removed > 0) log.warn({ removed }, 'removed orphaned sandbox containers');
    await reapStuckSubmissions({
      store,
      jobState: (id) => queue.getJobState(id),
      // Longer than a job can legitimately take with all its retries.
      olderThanMs: 5 * 60_000,
      log,
    });
  },
  log,
);

// On shutdown, stop taking jobs and let running ones finish, so no container is abandoned.
// docker-compose gives the worker 30 s (stop_grace_period) before it is killed; a run takes at
// most wallClockMs (15 s), so in-flight runs normally complete. The hard exit below is a backstop.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    log.info({ signal }, 'shutting down');
    setTimeout(() => {
      log.error('shutdown took too long; exiting');
      process.exit(1);
    }, 25_000).unref();
    void (async () => {
      await worker.close();
      await stopMaintenance();
      await queue.close();
      await closeDb();
      process.exit(0);
    })();
  });
}
