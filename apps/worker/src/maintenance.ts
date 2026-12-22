/**
 * Background clean-up that keeps the system consistent when something crashes. Every worker
 * runs it once a minute; each step is safe to run in several processes at the same time.
 */
import type { Logger } from 'pino';
import type { WorkerStore } from '@rp/db';

/**
 * States in which a job will never (again) reach a worker. A submission still waiting on such
 * a job is stuck. 'unknown' means the job is gone, e.g. Redis lost it in a restart.
 */
const DEAD_JOB_STATES = new Set(['unknown', 'failed', 'completed']);

export interface ReaperDeps {
  store: Pick<WorkerStore, 'findStuckSubmissions' | 'markFailed'>;
  /** The queue's state for a job id (BullMQ's Queue.getJobState). */
  jobState: (submissionId: string) => Promise<string>;
  /** Only submissions this old are checked, so ones being queued right now are left alone. */
  olderThanMs: number;
  log: Logger;
}

/**
 * Fail submissions that can never finish: still 'queued' or 'running' in Postgres, but with no
 * live job behind them. Without this a lost job would leave a run spinning forever. Returns how
 * many it failed.
 *
 * Postgres is the source of truth, Redis only a doorbell, so this checks one against the other
 * instead of trusting either alone: an old submission whose job is waiting behind a long queue
 * is left alone.
 */
export async function reapStuckSubmissions(deps: ReaperDeps): Promise<number> {
  const candidates = await deps.store.findStuckSubmissions(deps.olderThanMs);
  let reaped = 0;
  for (const id of candidates) {
    const state = await deps.jobState(id);
    if (!DEAD_JOB_STATES.has(state)) continue;
    // markFailed only changes queued/running rows, so racing another worker is harmless.
    await deps.store.markFailed(id);
    deps.log.warn({ submissionId: id, jobState: state }, 'failed a stuck submission');
    reaped++;
  }
  return reaped;
}

/**
 * Run `task` now and then every `intervalMs`, never overlapping itself, logging (not throwing)
 * its errors. Returns a function that stops the loop and waits for a pass in progress.
 */
export function every(
  intervalMs: number,
  task: () => Promise<void>,
  log: Logger,
): () => Promise<void> {
  let current: Promise<void> = Promise.resolve();
  let busy = false;
  const tick = () => {
    // Skip a beat rather than pile up if a pass is slower than the interval.
    if (busy) return;
    busy = true;
    current = task()
      .catch((err: unknown) => {
        log.error({ err }, 'maintenance pass failed');
      })
      .finally(() => {
        busy = false;
      });
  };
  tick();
  const timer = setInterval(tick, intervalMs);
  return async () => {
    clearInterval(timer);
    await current;
  };
}
