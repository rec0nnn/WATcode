/**
 * The BullMQ queue when Redis is unreachable: it must fail quickly, never hang. The last test
 * needs a real Redis (TEST_REDIS_URL, see apps/worker/test/pool.test.ts).
 */
import { randomUUID } from 'node:crypto';
import { createServer, type AddressInfo, type Server, type Socket } from 'node:net';
import { Queue, Worker } from 'bullmq';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBullRunQueue, QueueUnavailableError } from '../src/run-queue.ts';

const listen = (server: Server) =>
  new Promise<number>((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve((server.address() as AddressInfo).port);
    });
  });

describe('createBullRunQueue without Redis', () => {
  let cleanup: (() => unknown)[] = [];
  afterEach(async () => {
    for (const fn of cleanup.reverse()) await fn();
    cleanup = [];
    vi.restoreAllMocks();
  });

  function queueOn(port: number) {
    // BullMQ prints connection errors, which are the point here.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const queue = createBullRunQueue(`redis://127.0.0.1:${port}`, `test-${randomUUID()}`, 200);
    cleanup.push(() => queue.close());
    return queue;
  }

  it('fails quickly when nothing is listening', async () => {
    const server = createServer();
    const port = await listen(server);
    await new Promise((resolve) => server.close(resolve));

    const queue = queueOn(port);
    await expect(queue.pending()).rejects.toBeInstanceOf(QueueUnavailableError);
    await expect(queue.enqueue('a')).rejects.toBeInstanceOf(QueueUnavailableError);
  }, 3_000);

  it('fails quickly when Redis accepts connections but never answers', async () => {
    const sockets: Socket[] = [];
    const server = createServer((socket) => sockets.push(socket));
    const port = await listen(server);
    cleanup.push(() => {
      for (const socket of sockets) socket.destroy();
      server.close();
    });

    await expect(queueOn(port).pending()).rejects.toBeInstanceOf(QueueUnavailableError);
  }, 3_000);
});

const url = process.env.TEST_REDIS_URL;

describe.skipIf(!url)('createBullRunQueue (real Redis)', () => {
  it('hands out guest runs last, and counts them as pending', async () => {
    const name = `test-${randomUUID()}`;
    const queue = createBullRunQueue(url ?? '', name);
    const order: string[] = [];
    const worker = new Worker<{ submissionId: string }>(
      name,
      (job) => {
        order.push(job.data.submissionId);
        return Promise.resolve();
      },
      { connection: { url: url ?? '' }, autorun: false },
    );
    try {
      await queue.enqueue('guest-1', { guest: true });
      await queue.enqueue('guest-2', { guest: true });
      await queue.enqueue('member-1');
      await queue.enqueue('member-2');
      expect(await queue.pending()).toBe(4);
      void worker.run();
      await vi.waitFor(() => {
        expect(order).toEqual(['member-1', 'member-2', 'guest-1', 'guest-2']);
      });
    } finally {
      await worker.close();
      await queue.close();
      const raw = new Queue(name, { connection: { url: url ?? '' } });
      await raw.obliterate({ force: true });
      await raw.close();
    }
  });

  it('queues a submission once, and counts pending runs and live workers', async () => {
    const name = `test-${randomUUID()}`;
    const queue = createBullRunQueue(url ?? '', name);
    try {
      await queue.enqueue('a');
      await queue.enqueue('a');
      expect(await queue.pending()).toBe(1);

      expect(await queue.workers()).toBe(0);
      const worker = new Worker(name, null, { connection: { url: url ?? '' } });
      await worker.waitUntilReady();
      await vi.waitFor(async () => {
        expect(await queue.workers()).toBe(1);
      });
      await worker.close();
      await vi.waitFor(async () => {
        expect(await queue.workers()).toBe(0);
      });
    } finally {
      await queue.close();
      const raw = new Queue(name, { connection: { url: url ?? '' } });
      await raw.obliterate({ force: true });
      await raw.close();
    }
  });
});
