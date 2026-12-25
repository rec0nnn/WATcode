import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { TooManyRunsError } from '@rp/db';
import { runRequestSchema } from '@rp/shared';
import type { AppDeps } from '../app.ts';
import { currentUser, requireUser } from '../session.ts';

/** Running code, and the signed-in user's own submissions. Every route needs an account. */
export function runRoutes(
  app: FastifyInstance,
  { store, runQueue, maxPendingRuns, maxPendingRunsPerUser }: AppDeps,
) {
  /** Submit code to run. Returns immediately with an id to poll. */
  app.post('/api/runs', { preHandler: requireUser }, async (request, reply) => {
    const user = currentUser(request);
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

    let id: string;
    try {
      id = await store.createSubmission(
        { userId: user.id, problemId, language, code: run.code },
        { maxUnfinished: maxPendingRunsPerUser },
      );
    } catch (err) {
      if (!(err instanceof TooManyRunsError)) throw err;
      const runs = maxPendingRunsPerUser === 1 ? '1 run' : `${maxPendingRunsPerUser} runs`;
      return reply
        .code(429)
        .header('retry-after', '5')
        .send({ error: `You already have ${runs} in progress. Wait for one to finish.` });
    }
    try {
      await runQueue.enqueue(id);
    } catch (err) {
      // Don't leave a submission that will never run looking "queued" forever.
      await store.markFailed(id);
      throw err;
    }
    return reply.code(202).send({ id });
  });

  /** Poll a run: queued -> running -> done (with result) or failed. Only your own. */
  app.get<{ Params: { id: string } }>(
    '/api/runs/:id',
    { preHandler: requireUser },
    async (request, reply) => {
      const run = await store.getRunView(request.params.id, currentUser(request).id);
      if (!run) return reply.code(404).send({ error: 'Run not found' });
      return run;
    },
  );

  /** Your submissions for one problem, newest first. */
  app.get<{ Params: { slug: string } }>(
    '/api/problems/:slug/submissions',
    { preHandler: requireUser },
    (request) => store.listSubmissions(currentUser(request).id, request.params.slug),
  );

  /** One of your past submissions, with its code, so it can be reopened. */
  app.get<{ Params: { id: string } }>(
    '/api/submissions/:id',
    { preHandler: requireUser },
    async (request, reply) => {
      const submission = await store.getSubmission(request.params.id, currentUser(request).id);
      if (!submission) return reply.code(404).send({ error: 'Submission not found' });
      return submission;
    },
  );

  /** Which problems you've solved, for the ticks on the problem list. */
  app.get('/api/me/solved', { preHandler: requireUser }, async (request) => ({
    slugs: await store.solvedProblemSlugs(currentUser(request).id),
  }));
}
