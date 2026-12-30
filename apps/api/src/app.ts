import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import type { ApiStore, AuthStore } from '@rp/db';
import { MAX_CODE_BYTES } from '@rp/shared';
import { hashToken, SESSION_COOKIE } from './auth.ts';
import { QueueUnavailableError, type RunQueue } from './run-queue.ts';
import './session.ts';
import { authRoutes } from './routes/auth.ts';
import { leaderboardRoutes } from './routes/leaderboard.ts';
import { problemRoutes } from './routes/problems.ts';
import { readyRoutes } from './routes/ready.ts';
import { runRoutes } from './routes/runs.ts';

export interface AppDeps {
  runQueue: RunQueue;
  store: ApiStore & AuthStore;
  /** See MAX_PENDING_RUNS in config.ts. */
  maxPendingRuns: number;
  /** See MAX_PENDING_RUNS_PER_USER in config.ts. */
  maxPendingRunsPerUser: number;
  /** See MAX_SIGNUPS_PER_HOUR in config.ts. */
  maxSignupsPerHour: number;
  /** See GUEST_RUNS_PER_HOUR in config.ts. */
  guestRunsPerHour: number;
  /** Send the session cookie only over HTTPS. On for any real deployment. */
  cookieSecure: boolean;
  /** Proxy hops to trust for the client's IP (rate limiting); see TRUST_PROXY in config.ts. */
  trustProxy?: number;
  /** How long /api/ready waits for each part of the system. */
  readyTimeoutMs?: number;
  logger?: FastifyServerOptions['logger'];
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Build the HTTP app. Dependencies are passed in (not imported), so tests can build the app
 * with fakes and exercise it with app.inject(): no network, no Redis, no Postgres.
 */
export function buildApp(deps: AppDeps): FastifyInstance {
  const app = Fastify({
    logger: deps.logger ?? false,
    // Reject oversized bodies before they're parsed: code is capped at MAX_CODE_BYTES, plus
    // some room for the JSON around it.
    bodyLimit: MAX_CODE_BYTES * 2,
    // Trust the nearest `trustProxy` hops' X-Forwarded-For entries, and no others: anything
    // further left was written by the client and could be anything.
    trustProxy: (_address, hop) => hop < (deps.trustProxy ?? 0),
  });

  // JSON only. Fastify also parses text/plain by default, which is one of the body types an
  // HTML form on another site can POST without the browser asking us first.
  app.removeContentTypeParser('text/plain');

  void app.register(cookie);
  // Limits are applied by the routes that need them: sign-in and sign-up (routes/auth.ts) and
  // guest runs (routes/runs.ts).
  void app.register(rateLimit, { global: false });

  app.decorateRequest('user', null);

  app.addHook('onRequest', async (request, reply) => {
    // CSRF defence, second half (the first is the SameSite cookie): a state-changing request
    // must come from our own pages. Browsers always send Origin on cross-site POSTs, and
    // Sec-Fetch-Site says where a request came from.
    if (!SAFE_METHODS.has(request.method)) {
      const origin = request.headers.origin;
      const crossSite = request.headers['sec-fetch-site'] === 'cross-site';
      let foreign = crossSite;
      if (origin !== undefined) {
        try {
          foreign ||= new URL(origin).host !== request.headers.host;
        } catch {
          foreign = true;
        }
      }
      if (foreign) return reply.code(403).send({ error: 'Cross-site request refused.' });
    }

    // Who is this? Look the cookie's token up by its hash.
    const token = request.cookies[SESSION_COOKIE];
    request.user = token ? await deps.store.findSessionUser(hashToken(token)) : null;
  });

  // Server errors are logged in full but never described to the client: messages and stacks
  // can reveal internals. Client errors (4xx) keep their message, since it's about the request.
  app.setErrorHandler((err: { statusCode?: number; message: string }, request, reply) => {
    if (err instanceof QueueUnavailableError) {
      request.log.error({ err }, 'run queue unavailable');
      return reply
        .code(503)
        .header('retry-after', '30')
        .send({ error: 'The grader is unavailable right now. Please try again in a minute.' });
    }
    const status = err.statusCode ?? 500;
    if (status >= 500) {
      request.log.error({ err }, 'request failed');
      return reply.code(status).send({ error: 'Something went wrong on our side.' });
    }
    return reply.code(status).send({ error: err.message });
  });

  app.get('/api/health', () => ({ ok: true }));

  void app.register((scope, _opts, done) => {
    authRoutes(scope, deps);
    leaderboardRoutes(scope, deps);
    problemRoutes(scope, deps);
    readyRoutes(scope, deps);
    runRoutes(scope, deps);
    done();
  });

  return app;
}
