import { randomUUID } from 'node:crypto';
import type { ApiStore, AuthStore } from '@rp/db';
import type { LanguageLevel, ProblemDetail, RunView } from '@rp/shared';
import { buildApp, type AppDeps } from '../src/app.ts';
import type { RunQueue } from '../src/run-queue.ts';

export const DOUBLE: ProblemDetail = {
  slug: 'double-it',
  title: 'Double it',
  topic: 'recursion',
  difficulty: 'easy',
  language: 'isl',
  descriptionMd: 'Write `double`.',
  starterCode: '(define (double n) 0)',
  examples: [{ name: 'one', check: '(check-expect (double 1) 2)' }],
  hiddenTestCount: 2,
};

interface StoredSubmission {
  userId: string;
  problemId: number | null;
  language: LanguageLevel;
  code: string;
  createdAt: Date;
  view: RunView;
}

/** In-memory stand-in for the Postgres store, with one problem (id 1). */
export function fakeStore() {
  const submissions = new Map<string, StoredSubmission>();
  const users = new Map<string, { id: string; passwordHash: string }>();
  const sessions = new Map<string, { userId: string; expiresAt: Date }>();
  const usernameOf = (id: string) => [...users].find(([, u]) => u.id === id)?.[0];
  const own = (id: string, userId: string) => {
    const s = submissions.get(id);
    return s?.userId === userId ? s : undefined;
  };

  const store: ApiStore & AuthStore = {
    listProblems: () => {
      const { slug, title, topic, difficulty, language } = DOUBLE;
      return Promise.resolve([{ slug, title, topic, difficulty, language }]);
    },
    getProblem: (slug) => Promise.resolve(slug === DOUBLE.slug ? DOUBLE : null),
    findProblemForRun: (slug) =>
      Promise.resolve(slug === DOUBLE.slug ? { id: 1, language: DOUBLE.language } : null),
    createSubmission: (input) => {
      const id = randomUUID();
      submissions.set(id, { ...input, createdAt: new Date(), view: { id, state: 'queued' } });
      return Promise.resolve(id);
    },
    getRunView: (id, userId) => Promise.resolve(own(id, userId)?.view ?? null),
    markFailed: (id) => {
      const s = submissions.get(id);
      if (s) s.view = { id, state: 'failed' };
      return Promise.resolve();
    },
    listSubmissions: (userId, slug) =>
      Promise.resolve(
        [...submissions]
          .filter(([, s]) => s.userId === userId && slug === DOUBLE.slug && s.problemId === 1)
          .map(([id, s]) => ({
            id,
            createdAt: s.createdAt.toISOString(),
            state: s.view.state,
            status: null,
            passed: null,
            testsPassed: 0,
            testsTotal: 0,
          })),
      ),
    getSubmission: (id, userId) => {
      const s = own(id, userId);
      return Promise.resolve(
        s
          ? {
              id,
              problemSlug: s.problemId === 1 ? DOUBLE.slug : null,
              language: s.language,
              code: s.code,
              createdAt: s.createdAt.toISOString(),
              state: s.view.state,
            }
          : null,
      );
    },
    solvedProblemSlugs: () => Promise.resolve([]),

    createUser: (username, passwordHash) => {
      if (users.has(username)) return Promise.resolve(null);
      const id = randomUUID();
      users.set(username, { id, passwordHash });
      return Promise.resolve(id);
    },
    findUserForLogin: (username) => Promise.resolve(users.get(username) ?? null),
    createSession: (tokenHash, userId, expiresAt) => {
      sessions.set(tokenHash, { userId, expiresAt });
      return Promise.resolve();
    },
    findSessionUser: (tokenHash) => {
      const s = sessions.get(tokenHash);
      const username = s && s.expiresAt > new Date() ? usernameOf(s.userId) : undefined;
      return Promise.resolve(s && username ? { id: s.userId, username } : null);
    },
    deleteSession: (tokenHash) => {
      sessions.delete(tokenHash);
      return Promise.resolve();
    },
    deleteExpiredSessions: () => Promise.resolve(),
  };
  return { store, submissions, users, sessions };
}

/** In-memory stand-in for the BullMQ queue. */
export function fakeQueue() {
  const queued: string[] = [];
  const queue: RunQueue = {
    enqueue: (id) => {
      queued.push(id);
      return Promise.resolve();
    },
    // Every queued job counts as pending: the fake never runs anything.
    pending: () => Promise.resolve(queued.length),
    close: () => Promise.resolve(),
  };
  return { queue, queued };
}

/** The app with fake dependencies, plus a helper to sign a user up and get their cookie. */
export function testApp(overrides: Partial<AppDeps> = {}) {
  const db = fakeStore();
  const queue = fakeQueue();
  const app = buildApp({
    runQueue: queue.queue,
    store: db.store,
    maxPendingRuns: 10,
    cookieSecure: false,
    ...overrides,
  });

  /** Register `username` and return a Cookie header value for their session. */
  async function signUp(username = 'student', password = 'correct horse battery') {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { username, password },
    });
    if (res.statusCode !== 201) throw new Error(`sign-up failed: ${res.body}`);
    const cookie = res.cookies.find((c) => c.name === 'rp_session');
    if (!cookie) throw new Error('no session cookie');
    return `rp_session=${cookie.value}`;
  }

  return { app, db, queue, signUp };
}
