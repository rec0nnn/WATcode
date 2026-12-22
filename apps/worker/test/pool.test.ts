/**
 * The worker pool against a real Redis (BullMQ's behaviour is the thing under test), with a
 * fake store and a fake sandbox. Set TEST_REDIS_URL to run (CI does), e.g.
 *   docker run --rm -d -p 127.0.0.1:63790:6379 redis:8-alpine
 *   TEST_REDIS_URL=redis://127.0.0.1:63790 npm test -w @rp/worker
 */
import { randomUUID } from 'node:crypto';
import { Queue, type Worker } from 'bullmq';
import { afterEach, describe, expect, it } from 'vitest';
import type { SandboxJob } from '@rp/runner';
import { RUN_JOB_OPTIONS, type RunJobData, type RunResult } from '@rp/shared';
import { reapStuckSubmissions } from '../src/maintenance.ts';
import { createRunWorker } from '../src/run-worker.ts';
import { fakeWorkerStore, okResult, silentLog, waitFor } from './fakes.ts';

const url = process.env.TEST_REDIS_URL;

describe.skipIf(!url)('worker pool (real Redis)', () => {
  const connection = { url: url ?? '' };
  let cleanup: (() => Promise<unknown>)[] = [];

  afterEach(async () => {
    for (const fn of cleanup.reverse()) await fn();
    cleanup = [];
  });

  /** A fresh queue and a worker on it, both removed after the test. */
  function setup(runSandbox: (job: SandboxJob) => Promise<RunResult>, concurrency = 2) {
    const name = `test-${randomUUID()}`;
    const fake = fakeWorkerStore();
    const queue = new Queue<RunJobData>(name, {
      connection,
      // Production options, with the retry delay shortened so the tests stay fast.
      defaultJobOptions: { ...RUN_JOB_OPTIONS, backoff: { type: 'fixed', delay: 10 } },
    });
    const worker: Worker<RunJobData> = createRunWorker({
      connection,
      store: fake.store,
      runSandbox,
      concurrency,
      jobTimeoutMs: 500,
      log: silentLog,
      queueName: name,
    });
    cleanup.push(
      () => worker.close(),
      () => queue.obliterate({ force: true }).then(() => queue.close()),
    );
    const submit = async (id: string) => {
      fake.add(id);
      await queue.add('run', { submissionId: id }, { jobId: id });
    };
    return { fake, queue, worker, submit };
  }

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  it('never runs more than `concurrency` sandboxes at once, and finishes every job', async () => {
    let active = 0;
    let peak = 0;
    const { fake, submit } = setup(async () => {
      active++;
      peak = Math.max(peak, active);
      await sleep(50);
      active--;
      return okResult;
    }, 3);

    const ids = Array.from({ length: 12 }, (_, i) => `run-${i}`);
    for (const id of ids) await submit(id);
    await waitFor(() => ids.every((id) => fake.rows.get(id)?.state === 'done'));

    expect(peak).toBe(3);
    expect(ids.map((id) => fake.rows.get(id)?.claims)).toEqual(ids.map(() => 1));
  });

  it('retries a failure on our side, and succeeds if it clears', async () => {
    let calls = 0;
    const { fake, submit } = setup(() =>
      ++calls === 1 ? Promise.reject(new Error('docker unreachable')) : Promise.resolve(okResult),
    );
    await submit('flaky');
    await waitFor(() => fake.rows.get('flaky')?.state === 'done');
    expect(fake.rows.get('flaky')?.claims).toBe(2);
  });

  it('gives up after the last attempt and marks the submission failed', async () => {
    const { fake, submit } = setup(() => Promise.reject(new Error('docker unreachable')));
    await submit('broken');
    await waitFor(() => fake.rows.get('broken')?.state === 'failed');
    expect(fake.rows.get('broken')?.claims).toBe(RUN_JOB_OPTIONS.attempts);
  });

  it('frees the slot when a sandbox call hangs, then retries the run', async () => {
    let calls = 0;
    const { fake, submit } = setup(() =>
      ++calls === 1 ? new Promise<never>(() => undefined) : Promise.resolve(okResult),
    );
    await submit('hung');
    await waitFor(() => fake.rows.get('hung')?.state === 'done');
    expect(calls).toBe(2);
  });

  it("never retries a student's own failure: a timeout is a result, not an error", async () => {
    let calls = 0;
    const timeout: RunResult = { ...okResult, status: 'timeout', error: 'Time limit exceeded' };
    const { fake, submit } = setup(() => {
      calls++;
      return Promise.resolve(timeout);
    });
    await submit('loop');
    await waitFor(() => fake.rows.get('loop')?.state === 'done');
    await sleep(200); // a retry, if one were coming, would have started by now
    expect(calls).toBe(1);
    expect(fake.rows.get('loop')?.result?.status).toBe('timeout');
  });

  it('on shutdown, finishes the run in progress before closing', async () => {
    let started = false;
    const { fake, worker, submit } = setup(async () => {
      started = true;
      await sleep(300);
      return okResult;
    });
    await submit('in-flight');
    await waitFor(() => started);
    await worker.close();
    expect(fake.rows.get('in-flight')?.state).toBe('done');
  });

  it('reaper: fails a submission whose job Redis lost, keeps one whose job is waiting', async () => {
    // A queue with no worker, so the job stays waiting.
    const queue = new Queue<RunJobData>(`test-${randomUUID()}`, { connection });
    cleanup.push(() => queue.obliterate({ force: true }).then(() => queue.close()));
    const fake = fakeWorkerStore();
    fake.add('waiting');
    fake.add('lost');
    await queue.add('run', { submissionId: 'waiting' }, { jobId: 'waiting' });

    const reaped = await reapStuckSubmissions({
      store: fake.store,
      jobState: (id) => queue.getJobState(id),
      olderThanMs: 0,
      log: silentLog,
    });
    expect(reaped).toBe(1);
    expect(fake.rows.get('lost')?.state).toBe('failed');
    expect(fake.rows.get('waiting')?.state).toBe('queued');
  });
});
