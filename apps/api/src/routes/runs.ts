import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { TooManyRunsError } from '@rp/db';
import { runRequestSchema, type RunAccepted } from '@rp/shared';
import type { AppDeps } from '../app.ts';
import { SESSION_COOKIE } from '../auth.ts';
import { currentUser, requireUser } from '../session.ts';

/**
 * Guest runs that may be queued or running at once, from everyone together. The hourly limit is
 * per address; this holds when there are many addresses.
 */
const MAX_UNFINISHED_GUEST_RUNS = 10;

/**
 * Running code, and the signed-in user's own submissions. Guests may run code a few times an
 * hour and see the result; everything else needs an account.
 */
export function runRoutes(
  app: FastifyInstance,
  { store, runQueue, maxPendingRuns, maxPendingRunsPerUser, guestRunsPerHour }: AppDeps,
) {
  const guestRuns = app.createRateLimit({ max: guestRunsPerHour, timeWindow: '1 hour' });

  /** preHandler: an account, or a guest where guests are allowed. */
  async function allowGuests(request: FastifyRequest, reply: FastifyReply) {
    if (request.user) return;
    if (request.cookies[SESSION_COOKIE]) {
      // Their session has ended, but their page may not know. As a guest they would solve
      // problems and earn nothing, so say it once; without the cookie they are a guest.
      reply.clearCookie(SESSION_COOKIE, { path: '/' });
      return reply.code(401).send({ error: 'You have been signed out. Please sign in again.' });
    }
    if (guestRunsPerHour === 0) return requireUser(request, reply);
  }

  /** Submit code to run. Returns immediately with an id to poll. */
  app.post('/api/runs', { preHandler: allowGuests }, async (request, reply) => {
    const { user } = request;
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

    // Counted before the run is stored, so a burst can't get past it, and given back below if the
    // run doesn't happen after all.
    let guestRunsLeft: number | undefined;
    if (!user) {
      const limit = await guestRuns(request);
      if (!limit.isAllowed) {
        if (limit.isExceeded) {
          const minutes = Math.ceil(limit.ttlInSeconds / 60);
          return reply
            .code(429)
            .header('retry-after', String(limit.ttlInSeconds))
            .send({
              error:
                'You’ve used your guest runs for now. Sign in or create a free account to keep ' +
                `going, or try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`,
            });
        }
        guestRunsLeft = limit.remaining;
      }
    }
    const giveBack = async () => {
      if (!user) await guestRuns(request, { refund: true });
    };

    let id: string;
    try {
      id = await store.createSubmission(
        { userId: user?.id ?? null, problemId, language, code: run.code },
        { maxUnfinished: user ? maxPendingRunsPerUser : MAX_UNFINISHED_GUEST_RUNS },
      );
    } catch (err) {
      await giveBack();
      if (!(err instanceof TooManyRunsError)) throw err;
      if (!user) {
        return reply.code(503).header('retry-after', '10').send({
          error: 'Many guests are running code right now. Try again in a few seconds, or sign in.',
        });
      }
      const runs = maxPendingRunsPerUser === 1 ? '1 run' : `${maxPendingRunsPerUser} runs`;
      return reply
        .code(429)
        .header('retry-after', '5')
        .send({ error: `You already have ${runs} in progress. Wait for one to finish.` });
    }
    try {
      await runQueue.enqueue(id, { guest: !user });
    } catch (err) {
      await giveBack();
      // Don't leave a submission that will never run looking "queued" forever.
      await store.markFailed(id);
      throw err;
    }
    const accepted: RunAccepted = { id, ...(guestRunsLeft === undefined ? {} : { guestRunsLeft }) };
    return reply.code(202).send(accepted);
  });

  /**
   * Poll a run: queued -> running -> done (with result) or failed. Only your own or, signed out,
   * a guest run.
   */
  app.get<{ Params: { id: string } }>('/api/runs/:id', async (request, reply) => {
    const run = await store.getRunView(request.params.id, request.user?.id ?? null);
    if (!run) return reply.code(404).send({ error: 'Run not found' });
    return run;
  });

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
