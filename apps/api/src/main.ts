import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createBullRunQueue } from './run-queue.ts';

const config = loadConfig();
const runQueue = createBullRunQueue(config.REDIS_URL);
const app = buildApp({
  runQueue,
  logger: { level: config.LOG_LEVEL, base: { service: 'api' } },
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    app.log.info({ signal }, 'shutting down');
    void app
      .close()
      .then(() => runQueue.close())
      .then(() => process.exit(0));
  });
}

await app.listen({ host: config.HOST, port: config.PORT });
