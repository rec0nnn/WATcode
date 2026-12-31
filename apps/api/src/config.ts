import { z } from 'zod';

const schema = z.object({
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url().default('redis://localhost:6379'),
  /**
   * New runs are refused (503) while this many are already waiting or running. Past this the
   * wait would be long anyway, and an unbounded backlog is how a flood turns into an outage.
   */
  MAX_PENDING_RUNS: z.coerce.number().int().min(1).default(200),
  /**
   * New runs are refused (429) while their user has this many waiting or running, so one person
   * can't fill the queue for everyone. More than 1, since leaving a page or running again
   * abandons a run without stopping it.
   */
  MAX_PENDING_RUNS_PER_USER: z.coerce.number().int().min(1).default(3),
  /**
   * New accounts allowed per hour from one IP address. A class shares its campus address, so
   * raise this before a lab where everyone signs up at once.
   */
  MAX_SIGNUPS_PER_HOUR: z.coerce.number().int().min(1).default(60),
  /**
   * Runs per hour from one IP address for people without an account. 0 turns guest runs off. A
   * campus can share one address, so this is a taste of the site, not a way to use it.
   */
  GUEST_RUNS_PER_HOUR: z.coerce.number().int().min(0).default(5),
  /**
   * Send the session cookie only over HTTPS. Browsers accept secure cookies on
   * http://localhost, but not on a plain-HTTP LAN address, so this is opt-in for now; the
   * deployment guide turns it on.
   */
  COOKIE_SECURE: z.stringbool().default(false),
  /**
   * How many reverse proxies sit in front of the API. Their X-Forwarded-For entries are
   * trusted for the client's IP (used by rate limiting). 0 = use the TCP peer's address.
   */
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

export type ApiConfig = z.infer<typeof schema>;

/** Read and validate configuration from the environment. Throws with every problem listed. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    throw new Error(`Invalid API configuration:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}
