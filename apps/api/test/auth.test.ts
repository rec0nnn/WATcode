import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hashToken, SESSION_COOKIE } from '../src/auth.ts';
import { testApp } from './fakes.ts';

describe('accounts and sessions', () => {
  let t: ReturnType<typeof testApp>;
  beforeEach(() => {
    t = testApp();
  });
  afterEach(() => t.app.close());

  const post = (url: string, payload?: Record<string, unknown>, headers = {}) =>
    t.app.inject({ method: 'POST', url, headers, ...(payload ? { payload } : {}) });
  const me = (cookie?: string) =>
    t.app.inject({ method: 'GET', url: '/api/auth/me', headers: cookie ? { cookie } : {} });

  it('signs up, setting a locked-down session cookie', async () => {
    const res = await post('/api/auth/register', {
      username: 'Ada_L',
      password: 'analytical engine',
    });
    expect(res.statusCode).toBe(201);
    // Usernames are stored in lower case.
    expect(res.json()).toEqual({ user: { username: 'ada_l', showOnLeaderboard: true } });
    const cookie = res.cookies.find((c) => c.name === SESSION_COOKIE);
    expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Lax', path: '/' });
    expect(cookie?.value).toMatch(/^[\w-]{43}$/); // 32 random bytes, base64url
  });

  it('stores an argon2id hash, never the password', async () => {
    await post('/api/auth/register', { username: 'ada', password: 'analytical engine' });
    const stored = t.db.users.get('ada')?.passwordHash ?? '';
    expect(stored).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(stored).not.toContain('analytical');
  });

  it('stores only a hash of the session token', async () => {
    const cookie = await t.signUp();
    const token = cookie.split('=')[1] ?? '';
    expect(t.db.sessions.has(token)).toBe(false);
    expect(t.db.sessions.has(hashToken(token))).toBe(true);
  });

  it('refuses a taken username, whatever its case', async () => {
    await t.signUp('grace');
    const res = await post('/api/auth/register', { username: 'GRACE', password: 'cobol cobol' });
    expect(res.statusCode).toBe(409);
  });

  it.each([
    ['a short username', { username: 'ab', password: 'long enough' }],
    ['spaces in the username', { username: 'a b c', password: 'long enough' }],
    ['a short password', { username: 'valid', password: 'short' }],
    ['a huge password', { username: 'valid', password: 'x'.repeat(129) }],
    ['extra fields', { username: 'valid', password: 'long enough', admin: true }],
  ])('rejects %s', async (_, payload) => {
    const res = await post('/api/auth/register', payload);
    expect(res.statusCode).toBe(400);
    expect(t.db.users.size).toBe(0);
  });

  it('signs in with the right password only, with one message for every failure', async () => {
    await t.signUp('linus', 'penguins rule');
    const wrong = await post('/api/auth/login', { username: 'linus', password: 'penguins drool' });
    const nobody = await post('/api/auth/login', { username: 'nobody', password: 'penguins rule' });
    expect(wrong.statusCode).toBe(401);
    expect(nobody.statusCode).toBe(401);
    expect(wrong.json()).toEqual(nobody.json());

    const ok = await post('/api/auth/login', { username: 'Linus', password: 'penguins rule' });
    expect(ok.statusCode).toBe(200);
    expect(ok.json()).toEqual({ user: { username: 'linus', showOnLeaderboard: true } });
  });

  it('knows who is signed in, and forgets them after sign-out', async () => {
    expect((await me()).json()).toEqual({ user: null });
    const cookie = await t.signUp('ken');
    expect((await me(cookie)).json()).toEqual({
      user: { username: 'ken', showOnLeaderboard: true },
    });

    const out = await post('/api/auth/logout', undefined, { cookie });
    expect(out.statusCode).toBe(204);
    expect(out.cookies.find((c) => c.name === SESSION_COOKIE)?.value).toBe('');
    // The session is gone server-side too: the old cookie no longer works.
    expect((await me(cookie)).json()).toEqual({ user: null });
  });

  it('ignores forged and expired session cookies', async () => {
    expect((await me(`${SESSION_COOKIE}=made-up-token`)).json()).toEqual({ user: null });
    const cookie = await t.signUp('dennis');
    for (const s of t.db.sessions.values()) s.expiresAt = new Date(Date.now() - 1);
    expect((await me(cookie)).json()).toEqual({ user: null });
  });

  it('rate-limits sign-in attempts', async () => {
    const attempt = () => post('/api/auth/login', { username: 'x-user', password: 'guess-1234' });
    for (let i = 0; i < 10; i++) expect((await attempt()).statusCode).toBe(401);
    expect((await attempt()).statusCode).toBe(429);
  });
});

describe('sign-in and sign-up limits', () => {
  // One trusted proxy, as in production, so each request can come from its own address.
  let t: ReturnType<typeof testApp>;
  const start = (overrides = {}) => {
    t = testApp({ trustProxy: 1, ...overrides });
  };
  beforeEach(() => {
    start();
  });
  afterEach(() => t.app.close());

  const post = (action: string, username: string, password: string, from = '203.0.113.1') =>
    t.app.inject({
      method: 'POST',
      url: `/api/auth/${action}`,
      headers: { 'x-forwarded-for': from },
      payload: { username, password },
    });
  const failLogins = async (count: number, username: string, from?: string) => {
    for (let i = 0; i < count; i++) {
      expect((await post('login', username, 'wrong guess', from)).statusCode).toBe(401);
    }
  };

  it('blocks guesses at one account without blocking the others at that address', async () => {
    await post('register', 'ada', 'analytical engine');
    await post('register', 'grace', 'cobol cobol');
    await failLogins(10, 'ada');

    const blocked = await post('login', 'ada', 'analytical engine');
    expect(blocked.statusCode).toBe(429);
    expect(Number(blocked.headers['retry-after'])).toBeGreaterThan(0);
    expect(blocked.json<{ error: string }>().error).toMatch(/Too many attempts/);
    // Changing the case doesn't get round it.
    expect((await post('login', 'ADA', 'analytical engine')).statusCode).toBe(429);

    expect((await post('login', 'grace', 'cobol cobol')).statusCode).toBe(200);
  });

  it("doesn't let guesses from elsewhere lock someone out", async () => {
    await post('register', 'ada', 'analytical engine');
    await failLogins(10, 'ada', '198.51.100.9');
    expect((await post('login', 'ada', 'analytical engine')).statusCode).toBe(200);
  });

  it('counts only failures, so a class behind one address can sign in together', async () => {
    await post('register', 'ada', 'analytical engine');
    for (let i = 0; i < 70; i++) {
      expect((await post('login', 'ada', 'analytical engine')).statusCode).toBe(200);
    }
  });

  it('limits the failures from one address across all accounts', async () => {
    for (let i = 0; i < 60; i++) await failLogins(1, `user-${i}`);
    expect((await post('login', 'one-more', 'wrong guess')).statusCode).toBe(429);
    expect((await post('login', 'one-more', 'wrong guess', '198.51.100.9')).statusCode).toBe(401);
  });

  it('treats one IPv6 network as one address', async () => {
    for (let i = 0; i < 10; i++) await failLogins(1, 'ada', `2001:db8:1:1::${i + 1}`);
    expect((await post('login', 'ada', 'wrong guess', '2001:db8:1:1::ff')).statusCode).toBe(429);
    expect((await post('login', 'ada', 'wrong guess', '2001:db8:1:2::1')).statusCode).toBe(401);
  });

  it('limits new accounts per address, not counting refused sign-ups', async () => {
    start({ maxSignupsPerHour: 2 });
    const signUp = async (name: string, from?: string) =>
      (await post('register', name, 'long enough', from)).statusCode;
    expect(await signUp('first')).toBe(201);
    for (let i = 0; i < 3; i++) expect(await signUp('first')).toBe(409);
    expect(await signUp('second')).toBe(201);
    expect(await signUp('third')).toBe(429);
    expect(t.db.users.size).toBe(2);
    expect(await signUp('third', '198.51.100.9')).toBe(201);
  });

  it('limits probing for usernames that are taken', async () => {
    await post('register', 'ada', 'analytical engine');
    for (let i = 0; i < 60; i++) {
      expect((await post('register', 'ada', 'long enough')).statusCode).toBe(409);
    }
    expect((await post('register', 'ada', 'long enough')).statusCode).toBe(429);
  });
});

describe('CSRF defences', () => {
  const t = testApp();
  const run = (
    headers: Record<string, string>,
    payload: unknown = { language: 'bsl', code: '1' },
  ) =>
    t.app.inject({
      method: 'POST',
      url: '/api/runs',
      headers: { host: 'app.test', ...headers },
      payload: payload as string,
    });

  it('refuses a POST from another origin', async () => {
    const cookie = await t.signUp('victim');
    const res = await run({ cookie, origin: 'https://evil.example' });
    expect(res.statusCode).toBe(403);
    expect(t.db.submissions.size).toBe(0);
  });

  it('refuses a POST the browser marks as cross-site', async () => {
    const res = await run({ 'sec-fetch-site': 'cross-site' });
    expect(res.statusCode).toBe(403);
  });

  it('refuses text/plain bodies, which a form on another site could send', async () => {
    const res = await run({ 'content-type': 'text/plain' }, '{"language":"bsl","code":"1"}');
    expect(res.statusCode).toBe(415);
  });

  it('allows a POST from our own origin', async () => {
    const cookie = await t.signUp('local');
    const res = await run({ cookie, origin: 'http://app.test', 'sec-fetch-site': 'same-origin' });
    expect(res.statusCode).toBe(202);
  });
});
