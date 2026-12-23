import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { testApp } from './fakes.ts';

describe('leaderboard API', () => {
  let t: ReturnType<typeof testApp>;
  beforeEach(() => {
    t = testApp();
  });
  afterEach(() => t.app.close());

  const get = (url: string, cookie?: string) =>
    t.app.inject({ method: 'GET', url, headers: cookie ? { cookie } : {} });
  const patch = (payload: unknown, headers: Record<string, string> = {}) =>
    t.app.inject({ method: 'PATCH', url: '/api/me/settings', payload: payload as object, headers });

  it('is public, defaulting to page 1 of the overall board', async () => {
    const res = await get('/api/leaderboard');
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      course: null,
      page: 1,
      pageSize: 50,
      total: 0,
      rows: [],
      me: null,
    });
    expect(t.db.leaderboardCalls).toEqual([{ page: 1, viewerId: null }]);
  });

  it('passes the course and page through', async () => {
    const res = await get('/api/leaderboard?course=cs136&page=4');
    expect(res.statusCode).toBe(200);
    expect(t.db.leaderboardCalls).toEqual([{ course: 'cs136', page: 4, viewerId: null }]);
  });

  it.each([
    'course=cs999',
    'course=CS135',
    'page=0',
    'page=-1',
    'page=2.5',
    'page=abc',
    'page=1001',
    'sort=points',
  ])('refuses ?%s', async (query) => {
    const res = await get(`/api/leaderboard?${query}`);
    expect(res.statusCode).toBe(400);
    expect(t.db.leaderboardCalls).toEqual([]);
  });

  it('includes your own standing when signed in', async () => {
    const cookie = await t.signUp('viewer');
    const id = t.db.users.get('viewer')?.id;
    const res = await get('/api/leaderboard', cookie);
    expect(t.db.leaderboardCalls).toEqual([{ page: 1, viewerId: id }]);
    expect(res.json<{ me: unknown }>().me).toEqual({
      rank: null,
      username: 'viewer',
      points: 0,
      solved: 0,
      hidden: false,
    });
  });

  describe('settings', () => {
    it('needs an account', async () => {
      const res = await patch({ showOnLeaderboard: false });
      expect(res.statusCode).toBe(401);
    });

    it('hides you from the leaderboard, and /me reports it', async () => {
      const cookie = await t.signUp('shy');
      const res = await patch({ showOnLeaderboard: false }, { cookie });
      expect(res.statusCode).toBe(200);
      expect(res.json()).toEqual({ user: { username: 'shy', showOnLeaderboard: false } });
      expect(t.db.users.get('shy')?.showOnLeaderboard).toBe(false);

      const me = await get('/api/auth/me', cookie);
      expect(me.json()).toEqual({ user: { username: 'shy', showOnLeaderboard: false } });
      const board = await get('/api/leaderboard', cookie);
      expect(board.json<{ me: { hidden: boolean } }>().me.hidden).toBe(true);
    });

    it.each([
      ['a missing field', {}],
      ['a string', { showOnLeaderboard: 'false' }],
      ['extra fields', { showOnLeaderboard: true, admin: true }],
    ])('refuses %s', async (_, payload) => {
      const cookie = await t.signUp('picky');
      const res = await patch(payload, { cookie });
      expect(res.statusCode).toBe(400);
      expect(t.db.users.get('picky')?.showOnLeaderboard).toBe(true);
    });

    it('refuses a change from another site', async () => {
      const cookie = await t.signUp('target');
      const res = await patch(
        { showOnLeaderboard: false },
        { cookie, origin: 'https://evil.example', host: 'localhost:8080' },
      );
      expect(res.statusCode).toBe(403);
      expect(t.db.users.get('target')?.showOnLeaderboard).toBe(true);
    });
  });
});
