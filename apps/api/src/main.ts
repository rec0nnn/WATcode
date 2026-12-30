import { createDb, createStore } from '@rp/db';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createBullRunQueue } from './run-queue.ts';

const config = loadConfig();
const { db, close: closeDb } = createDb(config.DATABASE_URL);
const runQueue = createBullRunQueue(config.REDIS_URL);
const app = buildApp({
  runQueue,
  store: createStore(db),
  maxPendingRuns: config.MAX_PENDING_RUNS,
  maxPendingRunsPerUser: config.MAX_PENDING_RUNS_PER_USER,
  maxSignupsPerHour: config.MAX_SIGNUPS_PER_HOUR,
  guestRunsPerHour: config.GUEST_RUNS_PER_HOUR,
  cookieSecure: config.COOKIE_SECURE,
  trustProxy: config.TRUST_PROXY,
  logger: { level: config.LOG_LEVEL, base: { service: 'api' } },
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    app.log.info({ signal }, 'shutting down');
    void app
      .close()
      .then(() => runQueue.close())
      .then(() => closeDb())
      .then(() => process.exit(0));
  });
}

await app.listen({ host: config.HOST, port: config.PORT });
