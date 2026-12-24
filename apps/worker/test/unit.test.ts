import { describe, expect, it, vi } from 'vitest';
import type { SandboxJob } from '@rp/runner';
import { every, reapStuckSubmissions } from '../src/maintenance.ts';
import { isFinalAttempt, JobTimeoutError, processRun, withTimeout } from '../src/run-worker.ts';
import { fakeWorkerStore, okResult, silentLog } from './fakes.ts';

describe('withTimeout', () => {
  it('passes a result through', async () => {
    await expect(withTimeout(Promise.resolve(7), 1_000)).resolves.toBe(7);
  });

  it('rejects with JobTimeoutError once the deadline passes', async () => {
    await expect(withTimeout(new Promise(() => undefined), 20)).rejects.toBeInstanceOf(
      JobTimeoutError,
    );
  });
});

describe('isFinalAttempt', () => {
  it('is true only once every attempt has been used', () => {
    expect(isFinalAttempt({ attemptsMade: 1, opts: { attempts: 3 } })).toBe(false);
    expect(isFinalAttempt({ attemptsMade: 3, opts: { attempts: 3 } })).toBe(true);
    expect(isFinalAttempt({ attemptsMade: 1, opts: { attempts: 1 } })).toBe(true);
  });
});

describe('processRun', () => {
  const deps = (
    store = fakeWorkerStore(),
    runSandbox = vi.fn(() => Promise.resolve(okResult)),
  ) => ({
    fake: store,
    runSandbox,
    deps: { store: store.store, runSandbox, jobTimeoutMs: 1_000, log: silentLog },
  });

  it('claims, runs and saves the result', async () => {
    const { fake, runSandbox, deps: d } = deps();
    fake.add('a');
    await processRun('a', d);
    expect(runSandbox).toHaveBeenCalledWith<[SandboxJob]>({
      language: 'bsl',
      code: '1',
      tests: [],
      support: null,
      profile: 'checked',
    });
    expect(fake.rows.get('a')).toMatchObject({ state: 'done', result: okResult });
  });

  it.each([
    ['cs136', 'checked'],
    ['cs246', 'checked'],
    ['cs240', 'fast'],
    ['cs341', 'fast'],
    [null, 'checked'],
  ] as const)(
    'builds %s runs with the %s profile, passing the support code',
    async (course, profile) => {
      const support = '#pragma once\nint twice(int n);\n';
      const {
        fake,
        runSandbox,
        deps: d,
      } = deps(fakeWorkerStore({ course, language: 'cpp', support }));
      fake.add('a');
      await processRun('a', d);
      expect(runSandbox).toHaveBeenCalledWith(
        expect.objectContaining({ language: 'cpp', profile, support }),
      );
    },
  );

  it('skips a submission that is already finished, without running it', async () => {
    const { fake, runSandbox, deps: d } = deps();
    fake.add('a');
    await fake.store.markFailed('a');
    await processRun('a', d);
    expect(runSandbox).not.toHaveBeenCalled();
  });

  it('throws (so the queue retries) when the sandbox hangs', async () => {
    const { fake, deps: d } = deps(
      fakeWorkerStore(),
      vi.fn(() => new Promise<never>(() => undefined)),
    );
    fake.add('a');
    await expect(processRun('a', { ...d, jobTimeoutMs: 20 })).rejects.toBeInstanceOf(
      JobTimeoutError,
    );
    expect(fake.rows.get('a')?.state).toBe('running');
  });
});

describe('reapStuckSubmissions', () => {
  it('fails stuck submissions whose job is gone or dead, and leaves live ones alone', async () => {
    const fake = fakeWorkerStore();
    const jobs: Record<string, string> = {
      lost: 'unknown',
      dead: 'failed',
      done: 'completed',
      waiting: 'waiting',
      retrying: 'delayed',
      active: 'active',
    };
    for (const id of Object.keys(jobs)) fake.add(id);

    const reaped = await reapStuckSubmissions({
      store: fake.store,
      jobState: (id) => Promise.resolve(jobs[id] ?? 'unknown'),
      olderThanMs: 0,
      log: silentLog,
    });

    expect(reaped).toBe(3);
    const state = (id: string) => fake.rows.get(id)?.state;
    expect(['lost', 'dead', 'done'].map(state)).toEqual(['failed', 'failed', 'failed']);
    expect(['waiting', 'retrying', 'active'].map(state)).toEqual(['queued', 'queued', 'queued']);
  });
});

describe('every', () => {
  it('runs at once, then on an interval, never overlapping, and survives errors', async () => {
    vi.useFakeTimers();
    let calls = 0;
    let release: () => void = () => undefined;
    const stop = every(
      100,
      () => {
        calls++;
        if (calls === 1) return Promise.reject(new Error('boom'));
        // The second pass hangs until released.
        return new Promise<void>((r) => (release = r));
      },
      silentLog,
    );
    expect(calls).toBe(1);
    await vi.advanceTimersByTimeAsync(100);
    expect(calls).toBe(2);
    await vi.advanceTimersByTimeAsync(500);
    expect(calls).toBe(2); // still busy: ticks are skipped, not stacked
    release();
    await vi.advanceTimersByTimeAsync(100);
    expect(calls).toBe(3);
    release();
    await stop();
    vi.useRealTimers();
  });
});
