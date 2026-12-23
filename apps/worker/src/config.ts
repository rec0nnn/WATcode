import { z } from 'zod';

const schema = z.object({
  DATABASE_URL: z.url(),
  REDIS_URL: z.url().default('redis://localhost:6379'),
  /** Image built from sandbox/Dockerfile. */
  SANDBOX_IMAGE: z.string().min(1).default('racket-practice-sandbox:dev'),
  /** Image built from sandbox-c/Dockerfile, for C and C++. */
  SANDBOX_C_IMAGE: z.string().min(1).default('racket-practice-sandbox-c:dev'),
  /** Runs handled at once by this worker process. Scale out with more worker replicas. */
  WORKER_CONCURRENCY: z.coerce.number().int().min(1).max(32).default(2),
  /** How often to sweep orphaned containers and stuck submissions. */
  MAINTENANCE_INTERVAL_MS: z.coerce.number().int().min(1_000).default(60_000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

export type WorkerConfig = z.infer<typeof schema>;

/** Read and validate configuration from the environment. Throws with every problem listed. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): WorkerConfig {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    throw new Error(`Invalid worker configuration:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}
