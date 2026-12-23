import { pino } from 'pino';
import type { ClaimedSubmission, WorkerStore } from '@rp/db';
import type { RunResult } from '@rp/shared';

export const silentLog = pino({ level: 'silent' });

type State = 'queued' | 'running' | 'done' | 'failed';

/** In-memory stand-in for the Postgres store, recording what the worker does to each row. */
export function fakeWorkerStore(claim: Partial<ClaimedSubmission> = {}) {
  const rows = new Map<string, { state: State; claims: number; result?: RunResult }>();
  const store: WorkerStore = {
    claimSubmission(id) {
      const row = rows.get(id);
      if (!row || row.state === 'done' || row.state === 'failed') return Promise.resolve(null);
      row.state = 'running';
      row.claims++;
      const claimed: ClaimedSubmission = {
        id,
        problemId: null,
        course: null,
        language: 'bsl',
        code: '1',
        support: null,
        tests: [],
        ...claim,
      };
      return Promise.resolve(claimed);
    },
    finishSubmission(sub, result) {
      const row = rows.get(sub.id);
      if (row) Object.assign(row, { state: 'done', result });
      return Promise.resolve();
    },
    markFailed(id) {
      const row = rows.get(id);
      if (row && (row.state === 'queued' || row.state === 'running')) row.state = 'failed';
      return Promise.resolve();
    },
    findStuckSubmissions: () =>
      Promise.resolve([...rows].filter(([, r]) => r.state === 'queued').map(([id]) => id)),
  };
  const add = (id: string) => rows.set(id, { state: 'queued', claims: 0 });
  return { store, rows, add };
}

export const okResult: RunResult = {
  status: 'ok',
  output: '1\n',
  outputTruncated: false,
  tests: [],
  durationMs: 1,
};

/** Resolves once `check` is true, polling every 20 ms; rejects after `ms`. */
export async function waitFor(check: () => boolean, ms = 10_000): Promise<void> {
  const deadline = Date.now() + ms;
  while (!check()) {
    if (Date.now() > deadline) throw new Error('timed out waiting for condition');
    await new Promise((r) => setTimeout(r, 20));
  }
}
