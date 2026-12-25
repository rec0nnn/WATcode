import { normalizeIP } from '@fastify/rate-limit';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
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
 * Failed attempts allowed per minute: slow enough to make guessing passwords impractical. A whole
 * class can share one campus address, so only failures count, and the tight limit is for one
 * account from one address: guessing at your own locks out nobody else, there or elsewhere.
 */
const MAX_FAILURES_PER_ACCOUNT = 10;
const MAX_FAILURES_PER_ADDRESS = 60;

export function authRoutes(app: FastifyInstance, deps: AppDeps): void {
  const { store, cookieSecure } = deps;

  type Limiter = ReturnType<typeof app.createRateLimit>;
  const accountFailures = app.createRateLimit({
    max: MAX_FAILURES_PER_ACCOUNT,
    timeWindow: '1 minute',
    // Runs only once parseCredentials has accepted the body.
    keyGenerator: (request) => {
      const { username } = credentialsSchema.parse(request.body);
      return `${normalizeIP(request.ip)} ${username}`;
    },
  });
  const addressFailures = app.createRateLimit({
    max: MAX_FAILURES_PER_ADDRESS,
    timeWindow: '1 minute',
  });
  const signups = app.createRateLimit({ max: deps.maxSignupsPerHour, timeWindow: '1 hour' });

  /**
   * Count this attempt against every limit, or answer 429 and return false. Counting comes before
   * the password check, so a burst of guesses can't all get in before the first one fails; the
   * route then gives back whatever shouldn't have counted (see refund).
   */
  async function allow(request: FastifyRequest, reply: FastifyReply, limiters: Limiter[]) {
    for (const [i, limiter] of limiters.entries()) {
      const result = await limiter(request);
      if (result.isAllowed || !result.isExceeded) continue;
      // Refused, so it uses up none of the other limits.
      await refund(request, limiters.slice(0, i));
      void reply
        .code(429)
        .header('retry-after', String(result.ttlInSeconds))
        .send({ error: 'Too many attempts. Please wait a while and try again.' });
      return false;
    }
    return true;
  }

  async function refund(request: FastifyRequest, limiters: Limiter[]) {
    for (const limiter of limiters) await limiter(request, { refund: true });
  }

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

  app.post('/api/auth/register', async (request, reply) => {
    const creds = parseCredentials(request.body, reply);
    if (!creds) return reply;
    if (!(await allow(request, reply, [addressFailures, signups]))) return reply;
    const userId = await store.createUser(creds.username, await hashPassword(creds.password));
    if (!userId) {
      await refund(request, [signups]);
      return reply.code(409).send({ error: 'That username is taken.' });
    }
    await refund(request, [addressFailures]);
    await startSession(reply, userId);
    // New accounts appear on the leaderboard by default; the sign-up page says so.
    return reply.code(201).send({ user: { username: creds.username, showOnLeaderboard: true } });
  });

  app.post('/api/auth/login', async (request, reply) => {
    const creds = parseCredentials(request.body, reply);
    if (!creds) return reply;
    if (!(await allow(request, reply, [accountFailures, addressFailures]))) return reply;
    const user = await store.findUserForLogin(creds.username);
    const ok = user
      ? await verifyPassword(user.passwordHash, creds.password)
      : await verifyAgainstDummy(creds.password);
    // One message for both cases, so the response doesn't reveal which usernames exist.
    if (!user || !ok) return reply.code(401).send({ error: 'Wrong username or password.' });
    await refund(request, [accountFailures, addressFailures]);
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
