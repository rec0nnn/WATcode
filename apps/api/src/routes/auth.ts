import type { FastifyInstance, FastifyReply } from 'fastify';
import { z } from 'zod';
import { credentialsSchema, type MeResponse } from '@rp/shared';
import {
  hashPassword,
  hashToken,
  newSessionToken,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  verifyAgainstDummy,
  verifyPassword,
} from '../auth.ts';
import type { AppDeps } from '../app.ts';

/**
 * Sign-ups and sign-ins are rate limited per IP address: slow enough to make guessing
 * passwords impractical, generous enough that a real person never notices.
 */
const LOGIN_LIMIT = { rateLimit: { max: 10, timeWindow: '1 minute' } };
const REGISTER_LIMIT = { rateLimit: { max: 10, timeWindow: '1 hour' } };

export function authRoutes(app: FastifyInstance, deps: AppDeps): void {
  const { store, cookieSecure } = deps;

  /** Start a session for `userId` and hand its token to the browser in a cookie. */
  async function startSession(reply: FastifyReply, userId: string) {
    const token = newSessionToken();
    await store.deleteExpiredSessions(userId);
    await store.createSession(hashToken(token), userId, new Date(Date.now() + SESSION_TTL_MS));
    reply.setCookie(SESSION_COOKIE, token, {
      path: '/',
      // JavaScript can't read it, so an XSS bug can't steal the session.
      httpOnly: true,
      // Not sent on cross-site POSTs (one half of the CSRF defence; see app.ts).
      sameSite: 'lax',
      secure: cookieSecure,
      maxAge: SESSION_TTL_MS / 1000,
    });
  }

  const parseCredentials = (body: unknown, reply: FastifyReply) => {
    const parsed = credentialsSchema.safeParse(body);
    if (parsed.success) return parsed.data;
    void reply.code(400).send({
      error: parsed.error.issues[0]?.message ?? 'Invalid request',
      details: z.treeifyError(parsed.error),
    });
    return null;
  };

  app.post('/api/auth/register', { config: REGISTER_LIMIT }, async (request, reply) => {
    const creds = parseCredentials(request.body, reply);
    if (!creds) return reply;
    const userId = await store.createUser(creds.username, await hashPassword(creds.password));
    if (!userId) return reply.code(409).send({ error: 'That username is taken.' });
    await startSession(reply, userId);
    // New accounts appear on the leaderboard by default; the sign-up page says so.
    return reply.code(201).send({ user: { username: creds.username, showOnLeaderboard: true } });
  });

  app.post('/api/auth/login', { config: LOGIN_LIMIT }, async (request, reply) => {
    const creds = parseCredentials(request.body, reply);
    if (!creds) return reply;
    const user = await store.findUserForLogin(creds.username);
    const ok = user
      ? await verifyPassword(user.passwordHash, creds.password)
      : await verifyAgainstDummy(creds.password);
    // One message for both cases, so the response doesn't reveal which usernames exist.
    if (!user || !ok) return reply.code(401).send({ error: 'Wrong username or password.' });
    await startSession(reply, user.id);
    return { user: { username: creds.username, showOnLeaderboard: user.showOnLeaderboard } };
  });

  app.post('/api/auth/logout', async (request, reply) => {
    const token = request.cookies[SESSION_COOKIE];
    if (token) await store.deleteSession(hashToken(token));
    reply.clearCookie(SESSION_COOKIE, { path: '/' });
    return reply.code(204).send();
  });

  app.get('/api/auth/me', (request): MeResponse => ({
    user: request.user
      ? { username: request.user.username, showOnLeaderboard: request.user.showOnLeaderboard }
      : null,
  }));
}
