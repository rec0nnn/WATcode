import { describe, expect, it } from 'vitest';
import { fakeQueue, fakeStore, testApp } from './fakes.ts';

describe('GET /api/ready', () => {
  const ready = async (over: { ping?: () => Promise<void>; workers?: () => Promise<number> }) => {
    const { store } = fakeStore();
    const { queue } = fakeQueue();
    const t = testApp({
      store: { ...store, ...(over.ping ? { ping: over.ping } : {}) },
      runQueue: { ...queue, ...(over.workers ? { workers: over.workers } : {}) },
      readyTimeoutMs: 50,
    });
    const res = await t.app.inject({ method: 'GET', url: '/api/ready' });
    await t.app.close();
    return { status: res.statusCode, body: res.json<unknown>(), text: res.body };
  };
  const down = () => Promise.reject(new Error('secret-host refused'));

  it('is ready when the database, the queue and a worker all are', async () => {
    const { status, body } = await ready({});
    expect(status).toBe(200);
    expect(body).toEqual({ ok: true, database: true, queue: true, worker: true });
  });

  it('answers 503 and names what is down, without details', async () => {
    const database = await ready({ ping: down });
    expect(database.status).toBe(503);
    expect(database.body).toEqual({ ok: false, database: false, queue: true, worker: true });
    expect(database.text).not.toContain('secret-host');

    const queue = await ready({ workers: down });
    expect(queue.status).toBe(503);
    expect(queue.body).toEqual({ ok: false, database: true, queue: false, worker: false });
  });

  it('answers 503 when no worker is running', async () => {
    const { status, body } = await ready({ workers: () => Promise.resolve(0) });
    expect(status).toBe(503);
    expect(body).toEqual({ ok: false, database: true, queue: true, worker: false });
  });

  it('answers in time even when the database hangs', async () => {
    const { status, body } = await ready({ ping: () => new Promise(() => undefined) });
    expect(status).toBe(503);
    expect(body).toMatchObject({ database: false, queue: true });
  }, 2_000);
});
