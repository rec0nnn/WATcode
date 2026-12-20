import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { MAX_CODE_BYTES, type RunJobData, type RunView } from '@rp/shared';
import { buildApp } from '../src/app.ts';
import type { RunQueue } from '../src/run-queue.ts';

/** In-memory stand-in for the BullMQ queue. */
function fakeQueue() {
  const jobs = new Map<string, { data: RunJobData; view: RunView }>();
  let next = 1;
  const queue: RunQueue = {
    enqueue(data) {
      const id = String(next++);
      jobs.set(id, { data, view: { id, state: 'queued' } });
      return Promise.resolve(id);
    },
    get: (id) => Promise.resolve(jobs.get(id)?.view ?? null),
    close: () => Promise.resolve(),
  };
  return { queue, jobs };
}

describe('runs API', () => {
  let app: FastifyInstance;
  let fake: ReturnType<typeof fakeQueue>;

  beforeEach(() => {
    fake = fakeQueue();
    app = buildApp({ runQueue: fake.queue });
  });
  afterEach(() => app.close());

  it('accepts a valid run and queues it', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/runs',
      payload: { language: 'bsl', code: '(+ 1 2)' },
    });
    expect(res.statusCode).toBe(202);
    const { id } = res.json<{ id: string }>();
    expect(fake.jobs.get(id)?.data).toEqual({ language: 'bsl', code: '(+ 1 2)' });
  });

  it('rejects an unknown language level', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/runs',
      payload: { language: 'racket', code: '1' },
    });
    expect(res.statusCode).toBe(400);
    expect(fake.jobs.size).toBe(0);
  });

  it('rejects code over the size limit', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/runs',
      payload: { language: 'bsl', code: 'a'.repeat(MAX_CODE_BYTES + 1) },
    });
    expect(res.statusCode).toBe(400);
    expect(fake.jobs.size).toBe(0);
  });

  it('rejects bodies that are too large to parse', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/runs',
      payload: { language: 'bsl', code: 'a'.repeat(MAX_CODE_BYTES * 3) },
    });
    expect(res.statusCode).toBe(413);
  });

  it('rejects unexpected types', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/runs',
      payload: { language: 'bsl', code: 42 },
    });
    expect(res.statusCode).toBe(400);
  });

  it('returns the state of a run', async () => {
    const id = await fake.queue.enqueue({ language: 'bsl', code: '1' });
    const res = await app.inject({ method: 'GET', url: `/api/runs/${id}` });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ id, state: 'queued' });
  });

  it('returns 404 for unknown or malformed run ids', async () => {
    for (const id of ['999', 'abc', '../../etc', '1;DROP']) {
      const res = await app.inject({ method: 'GET', url: `/api/runs/${encodeURIComponent(id)}` });
      expect(res.statusCode).toBe(404);
    }
  });

  it('has a health check', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.json()).toEqual({ ok: true });
  });
});

describe('error handling', () => {
  it('never sends internal error details to the client', async () => {
    const failing: RunQueue = {
      enqueue: () => Promise.reject(new Error('redis://secret-host:6379 connection refused')),
      get: () => Promise.resolve(null),
      close: () => Promise.resolve(),
    };
    const app = buildApp({ runQueue: failing });
    const res = await app.inject({
      method: 'POST',
      url: '/api/runs',
      payload: { language: 'bsl', code: '1' },
    });
    expect(res.statusCode).toBe(500);
    expect(res.json()).toEqual({ error: 'Something went wrong on our side.' });
    expect(res.body).not.toContain('secret-host');
    await app.close();
  });

  it('keeps the message for client errors such as malformed JSON', async () => {
    const app = buildApp({ runQueue: fakeQueue().queue });
    const res = await app.inject({
      method: 'POST',
      url: '/api/runs',
      headers: { 'content-type': 'application/json' },
      payload: '{"language":',
    });
    expect(res.statusCode).toBe(400);
    expect(res.json<{ error: string }>().error).toMatch(/JSON/i);
    await app.close();
  });
});
