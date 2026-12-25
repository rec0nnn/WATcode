import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MAX_CODE_BYTES } from '@rp/shared';
import { QueueUnavailableError, type RunQueue } from '../src/run-queue.ts';
import { DOUBLE, fakeQueue, testApp } from './fakes.ts';

describe('runs API', () => {
  let t: ReturnType<typeof testApp>;
  let cookie: string;

  beforeEach(async () => {
    t = testApp({ maxPendingRuns: 3 });
    cookie = await t.signUp();
  });
  afterEach(() => t.app.close());

  const post = (payload: Record<string, unknown>, as: string | null = cookie) =>
    t.app.inject({
      method: 'POST',
      url: '/api/runs',
      payload,
      headers: as ? { cookie: as } : {},
    });
  const get = (url: string, as: string | null = cookie) =>
    t.app.inject({ method: 'GET', url, headers: as ? { cookie: as } : {} });

  it('requires an account to run anything', async () => {
    const res = await post({ language: 'bsl', code: '1' }, null);
    expect(res.statusCode).toBe(401);
    expect(t.db.submissions.size).toBe(0);
  });

  it('refuses new runs with 503 while the queue is full, and stores nothing', async () => {
    for (let i = 0; i < 3; i++) {
      expect((await post({ language: 'bsl', code: '1' })).statusCode).toBe(202);
    }
    const res = await post({ language: 'bsl', code: '1' });
    expect(res.statusCode).toBe(503);
    expect(res.headers['retry-after']).toBe('10');
    expect(res.json<{ error: string }>().error).toMatch(/busy/);
    expect(t.db.submissions.size).toBe(3);
    expect(t.queue.queued).toHaveLength(3);
  });

  it('refuses more runs from a user who has enough unfinished, without affecting others', async () => {
    const limited = testApp({ maxPendingRunsPerUser: 2 });
    const send = (as: string) =>
      limited.app.inject({
        method: 'POST',
        url: '/api/runs',
        payload: { language: 'bsl', code: '1' },
        headers: { cookie: as },
      });
    const greedy = await limited.signUp('greedy');
    for (let i = 0; i < 2; i++) expect((await send(greedy)).statusCode).toBe(202);

    const res = await send(greedy);
    expect(res.statusCode).toBe(429);
    expect(res.headers['retry-after']).toBe('5');
    expect(res.json<{ error: string }>().error).toMatch(/2 runs/);
    expect(limited.queue.queued).toHaveLength(2);

    expect((await send(await limited.signUp('patient'))).statusCode).toBe(202);
    await limited.app.close();
  });

  it('stores a playground run for its user and queues only its id', async () => {
    const res = await post({ language: 'bsl', code: '(+ 1 2)' });
    expect(res.statusCode).toBe(202);
    const { id } = res.json<{ id: string }>();
    expect(t.queue.queued).toEqual([id]);
    expect(t.db.submissions.get(id)).toMatchObject({
      userId: t.db.users.get('student')?.id,
      problemId: null,
      language: 'bsl',
      code: '(+ 1 2)',
    });
  });

  it("runs a problem in the problem's own language", async () => {
    const res = await post({ problemSlug: DOUBLE.slug, code: '(define (double n) (* 2 n))' });
    expect(res.statusCode).toBe(202);
    const { id } = res.json<{ id: string }>();
    expect(t.db.submissions.get(id)).toMatchObject({ problemId: 1, language: 'isl' });
  });

  it('rejects a problem run that also picks a language', async () => {
    const res = await post({ problemSlug: DOUBLE.slug, language: 'bsl', code: '1' });
    expect(res.statusCode).toBe(400);
    expect(t.db.submissions.size).toBe(0);
  });

  it('returns 404 for an unknown problem, storing nothing', async () => {
    const res = await post({ problemSlug: 'no-such-problem', code: '1' });
    expect(res.statusCode).toBe(404);
    expect(t.db.submissions.size).toBe(0);
    expect(t.queue.queued).toEqual([]);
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
    expect(t.db.submissions.size).toBe(0);
  });

  it('rejects bodies that are too large to parse', async () => {
    const res = await post({ language: 'bsl', code: 'a'.repeat(MAX_CODE_BYTES * 3) });
    expect(res.statusCode).toBe(413);
  });

  it('returns the state of a run', async () => {
    const { id } = (await post({ language: 'bsl', code: '1' })).json<{ id: string }>();
    const res = await get(`/api/runs/${id}`);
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
      const res = await get(`/api/runs/${encodeURIComponent(id)}`);
      expect(res.statusCode).toBe(404);
    }
  });

  it("hides one user's runs and submissions from everyone else", async () => {
    const { id } = (await post({ problemSlug: DOUBLE.slug, code: 'mine' })).json<{
      id: string;
    }>();
    const other = await t.signUp('someone-else');

    // Exactly like a run that doesn't exist: no hint that the id is real.
    expect((await get(`/api/runs/${id}`, other)).statusCode).toBe(404);
    expect((await get(`/api/submissions/${id}`, other)).statusCode).toBe(404);
    expect((await get(`/api/problems/${DOUBLE.slug}/submissions`, other)).json()).toEqual([]);
    // Signed out: 401 everywhere.
    expect((await get(`/api/runs/${id}`, null)).statusCode).toBe(401);
    expect((await get(`/api/submissions/${id}`, null)).statusCode).toBe(401);
  });

  it("lists the user's history for a problem, and reopens a submission", async () => {
    const { id } = (await post({ problemSlug: DOUBLE.slug, code: '(define (double n) n)' })).json<{
      id: string;
    }>();
    const history = (await get(`/api/problems/${DOUBLE.slug}/submissions`)).json<
      { id: string }[]
    >();
    expect(history.map((s) => s.id)).toEqual([id]);

    const detail = await get(`/api/submissions/${id}`);
    expect(detail.json()).toMatchObject({
      id,
      problemSlug: DOUBLE.slug,
      code: '(define (double n) n)',
      state: 'queued',
    });
  });

  it('lists solved problems for the signed-in user only', async () => {
    expect((await get('/api/me/solved')).json()).toEqual({ slugs: [] });
    expect((await get('/api/me/solved', null)).statusCode).toBe(401);
  });

  it('has a health check', async () => {
    expect((await get('/api/health', null)).json()).toEqual({ ok: true });
  });
});

describe('problems API', () => {
  const { app } = testApp();

  it('lists problems without signing in', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/problems' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([
      {
        slug: 'double-it',
        title: 'Double it',
        course: 'cs135',
        topics: ['natural-numbers', 'functions'],
        difficulty: 'easy',
        points: 10,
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
    const failing: RunQueue = {
      enqueue: () => Promise.reject(new Error('redis://secret-host:6379 connection refused')),
      pending: () => Promise.resolve(0),
      workers: () => Promise.resolve(1),
      close: () => Promise.resolve(),
    };
    const t = testApp({ runQueue: failing });
    const cookie = await t.signUp();
    const res = await t.app.inject({
      method: 'POST',
      url: '/api/runs',
      headers: { cookie },
      payload: { language: 'bsl', code: '1' },
    });
    expect(res.statusCode).toBe(500);
    expect(res.json()).toEqual({ error: 'Something went wrong on our side.' });
    expect(res.body).not.toContain('secret-host');
    expect([...t.db.submissions.values()].map((s) => s.view.state)).toEqual(['failed']);
    await t.app.close();
  });

  describe('when Redis is unreachable', () => {
    const down = () => Promise.reject(new QueueUnavailableError(new Error('secret-host refused')));
    const runWith = async (over: Pick<RunQueue, 'pending' | 'enqueue'>) => {
      const runQueue = { ...fakeQueue().queue, ...over };
      const t = testApp({ runQueue });
      const cookie = await t.signUp();
      const res = await t.app.inject({
        method: 'POST',
        url: '/api/runs',
        headers: { cookie },
        payload: { language: 'bsl', code: '1' },
      });
      await t.app.close();
      expect(res.statusCode).toBe(503);
      expect(res.headers['retry-after']).toBe('30');
      expect(res.json<{ error: string }>().error).toMatch(/grader is unavailable/);
      expect(res.body).not.toContain('secret-host');
      return [...t.db.submissions.values()].map((s) => s.view.state);
    };

    it('says so and stores nothing', async () => {
      expect(await runWith({ pending: down, enqueue: down })).toEqual([]);
    });

    it('fails the submission if Redis goes away just before it is queued', async () => {
      const pending = () => Promise.resolve(0);
      expect(await runWith({ pending, enqueue: down })).toEqual(['failed']);
    });
  });

  it('keeps the message for client errors such as malformed JSON', async () => {
    const t = testApp();
    const res = await t.app.inject({
      method: 'POST',
      url: '/api/runs',
      headers: { 'content-type': 'application/json' },
      payload: '{"language":',
    });
    expect(res.statusCode).toBe(400);
    expect(res.json<{ error: string }>().error).toMatch(/JSON/i);
    await t.app.close();
  });
});
