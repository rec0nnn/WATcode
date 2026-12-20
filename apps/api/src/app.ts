import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import { z } from 'zod';
import { MAX_CODE_BYTES, runRequestSchema } from '@rp/shared';
import type { RunQueue } from './run-queue.ts';

export interface AppDeps {
  runQueue: RunQueue;
  logger?: FastifyServerOptions['logger'];
}

/**
 * Build the HTTP app. Dependencies are passed in (not imported), so tests can build the app
 * with fakes and exercise it with app.inject() — no network, no Redis.
 */
export function buildApp({ runQueue, logger = false }: AppDeps): FastifyInstance {
  const app = Fastify({
    logger,
    // Reject oversized bodies before they're parsed: code is capped at MAX_CODE_BYTES, plus
    // some room for the JSON around it.
    bodyLimit: MAX_CODE_BYTES * 2,
  });

  // Server errors are logged in full but never described to the client: messages and stacks
  // can reveal internals. Client errors (4xx) keep their message, since it's about the request.
  app.setErrorHandler((err: { statusCode?: number; message: string }, request, reply) => {
    const status = err.statusCode ?? 500;
    if (status >= 500) {
      request.log.error({ err }, 'request failed');
      return reply.code(status).send({ error: 'Something went wrong on our side.' });
    }
    return reply.code(status).send({ error: err.message });
  });

  app.get('/api/health', () => ({ ok: true }));

  /** Submit code to run. Returns immediately with an id to poll. */
  app.post('/api/runs', async (request, reply) => {
    const parsed = runRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: 'Invalid request', details: z.treeifyError(parsed.error) });
    }
    const id = await runQueue.enqueue(parsed.data);
    return reply.code(202).send({ id });
  });

  /** Poll a run: queued -> running -> done (with result) or failed. */
  app.get<{ Params: { id: string } }>('/api/runs/:id', async (request, reply) => {
    const { id } = request.params;
    // Job ids are BullMQ's numeric counters; reject anything else before touching Redis.
    if (!/^\d{1,20}$/.test(id)) return reply.code(404).send({ error: 'Run not found' });
    const run = await runQueue.get(id);
    if (!run) return reply.code(404).send({ error: 'Run not found' });
    return run;
  });

  return app;
}
