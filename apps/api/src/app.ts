import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import { z } from 'zod';
import type { ApiStore } from '@rp/db';
import { MAX_CODE_BYTES, runRequestSchema } from '@rp/shared';
import type { RunQueue } from './run-queue.ts';

export interface AppDeps {
  runQueue: RunQueue;
  store: ApiStore;
  /** See MAX_PENDING_RUNS in config.ts. */
  maxPendingRuns: number;
  logger?: FastifyServerOptions['logger'];
}

/**
 * Build the HTTP app. Dependencies are passed in (not imported), so tests can build the app
 * with fakes and exercise it with app.inject(): no network, no Redis, no Postgres.
 */
export function buildApp({
  runQueue,
  store,
  maxPendingRuns,
  logger = false,
}: AppDeps): FastifyInstance {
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

  /** Every problem, in teaching order. */
  app.get('/api/problems', () => store.listProblems());

  /** One problem: its description, starter code and public examples. Never the solution. */
  app.get<{ Params: { slug: string } }>('/api/problems/:slug', async (request, reply) => {
    const problem = await store.getProblem(request.params.slug);
    if (!problem) return reply.code(404).send({ error: 'Problem not found' });
    return problem;
  });

  /** Submit code to run. Returns immediately with an id to poll. */
  app.post('/api/runs', async (request, reply) => {
    const parsed = runRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: 'Invalid request', details: z.treeifyError(parsed.error) });
    }
    const run = parsed.data;

    let problemId: number | null = null;
    let language = 'language' in run ? run.language : null;
    if ('problemSlug' in run) {
      const problem = await store.findProblemForRun(run.problemSlug);
      if (!problem) return reply.code(404).send({ error: 'Problem not found' });
      // A problem always runs in its own language level, whatever the client asks for.
      problemId = problem.id;
      language = problem.language;
    }
    if (language === null) throw new Error('unreachable: run has neither problem nor language');

    // Backpressure: checked before anything is written, so a refused run leaves no trace.
    if ((await runQueue.pending()) >= maxPendingRuns) {
      return reply
        .code(503)
        .header('retry-after', '10')
        .send({ error: 'The grader is busy right now. Please try again in a few seconds.' });
    }

    const id = await store.createSubmission({ problemId, language, code: run.code });
    try {
      await runQueue.enqueue(id);
    } catch (err) {
      // Don't leave a submission that will never run looking "queued" forever.
      await store.markFailed(id);
      throw err;
    }
    return reply.code(202).send({ id });
  });

  /** Poll a run: queued -> running -> done (with result) or failed. */
  app.get<{ Params: { id: string } }>('/api/runs/:id', async (request, reply) => {
    const run = await store.getRunView(request.params.id);
    if (!run) return reply.code(404).send({ error: 'Run not found' });
    return run;
  });

  return app;
}
