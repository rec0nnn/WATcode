import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { leaderboardQuerySchema, settingsSchema, type MeResponse } from '@rp/shared';
import type { AppDeps } from '../app.ts';
import { currentUser, requireUser } from '../session.ts';

/** The leaderboard, and the setting that decides whether you appear on it. */
export function leaderboardRoutes(app: FastifyInstance, { store }: AppDeps): void {
  /**
   * Public: anyone can see who is on the board. Signed in, the response also carries your own
   * standing, even when you are off this page or have chosen to be hidden.
   */
  app.get('/api/leaderboard', async (request, reply) => {
    const parsed = leaderboardQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: 'Invalid leaderboard query', details: z.treeifyError(parsed.error) });
    }
    const { course, page } = parsed.data;
    return store.leaderboard({
      page,
      viewerId: request.user?.id ?? null,
      ...(course ? { course } : {}),
    });
  });

  /** Your settings. Only one so far: whether you appear on the leaderboard. */
  app.patch('/api/me/settings', { preHandler: requireUser }, async (request, reply) => {
    const parsed = settingsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply
        .code(400)
        .send({ error: 'Invalid settings', details: z.treeifyError(parsed.error) });
    }
    const user = await store.setShowOnLeaderboard(
      currentUser(request).id,
      parsed.data.showOnLeaderboard,
    );
    // The session outlived its account (deleted mid-request): treat it as signed out.
    if (!user) return reply.code(401).send({ error: 'Please sign in first.' });
    const body: MeResponse = { user };
    return body;
  });
}
