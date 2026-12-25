import type { Logger } from 'pino';
import { MAX_WALL_CLOCK_MS } from '@rp/runner';

/**
 * How long a stopping worker waits for the runs it has: the longest a sandbox may live, plus a
 * little to remove its container and save the result. stop_grace_period in docker-compose.yml
 * must be longer still, or Docker kills the worker first (test/shutdown.test.ts checks it).
 */
export const SHUTDOWN_DEADLINE_MS = MAX_WALL_CLOCK_MS + 10_000;

export interface ShutdownDeps {
  /** Stops taking jobs, waits for the running ones, then closes every connection. */
  close: () => Promise<void>;
  /** In production: process.exit. */
  exit: (code: number) => void;
  log: Logger;
}

/**
 * Stop the worker without abandoning a run: exit once everything has closed, or with an error
 * if that fails or something hangs past the deadline.
 */
export async function shutDown({ close, exit, log }: ShutdownDeps): Promise<void> {
  let timer: NodeJS.Timeout | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`shutdown took longer than ${SHUTDOWN_DEADLINE_MS} ms`));
    }, SHUTDOWN_DEADLINE_MS);
  });
  try {
    await Promise.race([close(), deadline]);
    exit(0);
  } catch (err) {
    log.error({ err }, 'could not shut down cleanly; exiting');
    exit(1);
  } finally {
    clearTimeout(timer);
  }
}
