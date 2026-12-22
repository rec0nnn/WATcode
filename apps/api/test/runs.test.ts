import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { MAX_CODE_BYTES } from '@rp/shared';
import { buildApp } from '../src/app.ts';
import type { RunQueue } from '../src/run-queue.ts';
import { DOUBLE, fakeQueue, fakeStore } from './fakes.ts';

describe('runs API', () => {
  let app: FastifyInstance;
  let db: ReturnType<typeof fakeStore>;
  let queue: ReturnType<typeof fakeQueue>;

  beforeEach(() => {
    db = fakeStore();
    queue = fakeQueue();
    app = buildApp({ runQueue: queue.queue, store: db.store, maxPendingRuns: 3 });
  });
  afterEach(() => app.close());

  const post = (payload: Record<string, unknown>) =>
    app.inject({ method: 'POST', url: '/api/runs', payload });

  it('refuses new runs with 503 while the queue is full, and stores nothing', async () => {
    for (let i = 0; i < 3; i++) {
      expect((await post({ language: 'bsl', code: '1' })).statusCode).toBe(202);
    }
    const res = await post({ language: 'bsl', code: '1' });
    expect(res.statusCode).toBe(503);
    expect(res.headers['retry-after']).toBe('10');
    expect(res.json<{ error: string }>().error).toMatch(/busy/);
    expect(db.submissions.size).toBe(3);
    expect(queue.queued).toHaveLength(3);
  });

  it('stores a playground run and queues only its id', async () => {
    const res = await post({ language: 'bsl', code: '(+ 1 2)' });
    expect(res.statusCode).toBe(202);
    const { id } = res.json<{ id: string }>();
    expect(queue.queued).toEqual([id]);
    expect(db.submissions.get(id)).toMatchObject({
      problemId: null,
      language: 'bsl',
      code: '(+ 1 2)',
    });
  });

  it("runs a problem in the problem's own language", async () => {
    const res = await post({ problemSlug: DOUBLE.slug, code: '(define (double n) (* 2 n))' });
    expect(res.statusCode).toBe(202);
    const { id } = res.json<{ id: string }>();
    expect(db.submissions.get(id)).toMatchObject({ problemId: 1, language: 'isl' });
  });

  it('rejects a problem run that also picks a language', async () => {
    const res = await post({ problemSlug: DOUBLE.slug, language: 'bsl', code: '1' });
    expect(res.statusCode).toBe(400);
    expect(db.submissions.size).toBe(0);
  });

  it('returns 404 for an unknown problem, storing nothing', async () => {
    const res = await post({ problemSlug: 'no-such-problem', code: '1' });
    expect(res.statusCode).toBe(404);
    expect(db.submissions.size).toBe(0);
    expect(queue.queued).toEqual([]);
  });

  it.each([
    ['an unknown language level', { language: 'racket', code: '1' }],
    ['a wrongly typed field', { language: 'bsl', code: 42 }],
    ['an unexpected field', { language: 'bsl', code: '1', userId: 'admin' }],
    ['neither a problem nor a language', { code: '1' }],
    ['a malformed problem slug', { problemSlug: '../etc/passwd', code: '1' }],
    ['code over the size limit', { language: 'bsl', code: 'a'.repeat(MAX_CODE_BYTES + 1) }],
  ])('rejects %s', async (_, payload) => {
    const res = await post(payload);
    expect(res.statusCode).toBe(400);
    expect(db.submissions.size).toBe(0);
  });

  it('rejects bodies that are too large to parse', async () => {
    const res = await post({ language: 'bsl', code: 'a'.repeat(MAX_CODE_BYTES * 3) });
    expect(res.statusCode).toBe(413);
  });

  it('returns the state of a run', async () => {
    const { id } = (await post({ language: 'bsl', code: '1' })).json<{ id: string }>();
    const res = await app.inject({ method: 'GET', url: `/api/runs/${id}` });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ id, state: 'queued' });
  });

  it('returns 404 for unknown or malformed run ids', async () => {
    for (const id of [
      '999',
      'abc',
      '../../etc',
      '1;DROP',
      '00000000-0000-4000-8000-000000000000',
    ]) {
      const res = await app.inject({ method: 'GET', url: `/api/runs/${encodeURIComponent(id)}` });
      expect(res.statusCode).toBe(404);
    }
  });

  it('has a health check', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.json()).toEqual({ ok: true });
  });
});

describe('problems API', () => {
  const app = buildApp({
    runQueue: fakeQueue().queue,
    store: fakeStore().store,
    maxPendingRuns: 10,
  });

  it('lists problems', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/problems' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([
      {
        slug: 'double-it',
        title: 'Double it',
        topic: 'recursion',
        difficulty: 'easy',
        language: 'isl',
      },
    ]);
  });

  it('returns one problem', async () => {
    const res = await app.inject({ method: 'GET', url: `/api/problems/${DOUBLE.slug}` });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual(DOUBLE);
  });

  it('returns 404 for an unknown problem', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/problems/nope' });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: 'Problem not found' });
  });
});

describe('error handling', () => {
  it('never sends internal error details to the client, and fails the submission', async () => {
    const db = fakeStore();
    const failing: RunQueue = {
      enqueue: () => Promise.reject(new Error('redis://secret-host:6379 connection refused')),
      pending: () => Promise.resolve(0),
      close: () => Promise.resolve(),
    };
    const app = buildApp({ runQueue: failing, store: db.store, maxPendingRuns: 10 });
    const res = await app.inject({
      method: 'POST',
      url: '/api/runs',
      payload: { language: 'bsl', code: '1' },
    });
    expect(res.statusCode).toBe(500);
    expect(res.json()).toEqual({ error: 'Something went wrong on our side.' });
    expect(res.body).not.toContain('secret-host');
    expect([...db.submissions.values()].map((s) => s.view.state)).toEqual(['failed']);
    await app.close();
  });

  it('keeps the message for client errors such as malformed JSON', async () => {
    const app = buildApp({
      runQueue: fakeQueue().queue,
      store: fakeStore().store,
      maxPendingRuns: 10,
    });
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
