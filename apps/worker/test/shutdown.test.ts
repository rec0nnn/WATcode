import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_WALL_CLOCK_MS } from '@rp/runner';
import { SHUTDOWN_DEADLINE_MS, shutDown } from '../src/shutdown.ts';
import { silentLog } from './fakes.ts';

describe('shutDown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  /** Shut down a worker whose last run ends after `runMs`. */
  function stop(runMs: number) {
    const exit = vi.fn<(code: number) => void>();
    const close = () => new Promise<void>((resolve) => setTimeout(resolve, runMs));
    void shutDown({ close, exit, log: silentLog });
    return exit;
  }

  it('waits for the longest run a sandbox allows, then exits cleanly', async () => {
    const exit = stop(MAX_WALL_CLOCK_MS);
    await vi.advanceTimersByTimeAsync(MAX_WALL_CLOCK_MS - 1);
    expect(exit).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(SHUTDOWN_DEADLINE_MS);
    expect(exit.mock.calls).toEqual([[0]]);
  });

  it('gives up on a run that hangs', async () => {
    const exit = stop(SHUTDOWN_DEADLINE_MS * 10);
    await vi.advanceTimersByTimeAsync(SHUTDOWN_DEADLINE_MS);
    expect(exit.mock.calls).toEqual([[1]]);
  });

  it('exits with an error when closing fails', async () => {
    const exit = vi.fn<(code: number) => void>();
    await shutDown({
      close: () => Promise.reject(new Error('redis went away')),
      exit,
      log: silentLog,
    });
    expect(exit.mock.calls).toEqual([[1]]);
  });

  it('gives up before docker compose would kill the worker', () => {
    const compose = readFileSync(new URL('../../../docker-compose.yml', import.meta.url), 'utf8');
    const grace = /stop_grace_period: (\d+)s/.exec(compose)?.[1];
    expect(Number(grace) * 1_000).toBeGreaterThan(SHUTDOWN_DEADLINE_MS);
  });
});
