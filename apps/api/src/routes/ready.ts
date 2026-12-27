import type { FastifyInstance } from 'fastify';
import type { AppDeps } from '../app.ts';
import { withDeadline } from '../deadline.ts';

/**
 * Can the site do its job right now: is Postgres answering, is Redis, and is a worker running?
 * For an uptime monitor, so it needs no account and says only which part is down. The details go
 * to the log. (/api/health just says the API itself is up, for Docker.)
 */
export function readyRoutes(
  app: FastifyInstance,
  { store, runQueue, readyTimeoutMs = 3_000 }: AppDeps,
): void {
  app.get('/api/ready', async (request, reply) => {
    const check = (what: string, work: Promise<unknown>) =>
      withDeadline(work, readyTimeoutMs, what).catch((err: unknown) => {
        request.log.error({ err }, `not ready: ${what}`);
        return null;
      });
    const [database, workers] = await Promise.all([
      check(
        'database',
        store.ping().then(() => true),
      ),
      check('queue', runQueue.workers()),
    ]);
    const parts = {
      database: database !== null,
      queue: workers !== null,
      worker: typeof workers === 'number' && workers > 0,
    };
    const ok = parts.database && parts.queue && parts.worker;
    return reply.code(ok ? 200 : 503).send({ ok, ...parts });
  });
}
