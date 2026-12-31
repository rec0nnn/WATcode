import { randomUUID } from 'node:crypto';
import { TooManyRunsError, type ApiStore, type AuthStore } from '@rp/db';
import {
  LEADERBOARD_PAGE_SIZE,
  type CourseId,
  type LanguageLevel,
  type ProblemDetail,
  type RunView,
} from '@rp/shared';
import { buildApp, type AppDeps } from '../src/app.ts';
import type { RunQueue } from '../src/run-queue.ts';

export const DOUBLE: ProblemDetail = {
  slug: 'double-it',
  title: 'Double it',
  course: 'cs135',
  topics: ['natural-numbers', 'functions'],
  difficulty: 'easy',
  points: 10,
  language: 'isl',
  descriptionMd: 'Write `double`.',
  starterCode: '(define (double n) 0)',
  examples: [{ name: 'one', check: '(check-expect (double 1) 2)' }],
  hiddenTestCount: 2,
};

interface StoredSubmission {
  userId: string | null;
  problemId: number | null;
  language: LanguageLevel;
  code: string;
  createdAt: Date;
  view: RunView;
}

/** In-memory stand-in for the Postgres store, with one problem (id 1). */
export function fakeStore() {
  const submissions = new Map<string, StoredSubmission>();
  const users = new Map<string, { id: string; passwordHash: string; showOnLeaderboard: boolean }>();
  /** Every leaderboard query the routes made, so tests can check what reached the store. */
  const leaderboardCalls: { course?: CourseId; page: number; viewerId: string | null }[] = [];
  const sessions = new Map<string, { userId: string; expiresAt: Date }>();
  const usernameOf = (id: string) => [...users].find(([, u]) => u.id === id)?.[0];
  const own = (id: string, userId: string | null) => {
    const s = submissions.get(id);
    return s?.userId === userId ? s : undefined;
  };

  const store: ApiStore & AuthStore = {
    ping: () => Promise.resolve(),
    listProblems: () => {
      const { slug, title, course, topics, difficulty, points, language } = DOUBLE;
      return Promise.resolve([{ slug, title, course, topics, difficulty, points, language }]);
    },
    getProblem: (slug) => Promise.resolve(slug === DOUBLE.slug ? DOUBLE : null),
    findProblemForRun: (slug) =>
      Promise.resolve(slug === DOUBLE.slug ? { id: 1, language: DOUBLE.language } : null),
    createSubmission: (input, { maxUnfinished } = { maxUnfinished: Infinity }) => {
      const unfinished = [...submissions.values()].filter(
        (s) => s.userId === input.userId && ['queued', 'running'].includes(s.view.state),
      );
      if (unfinished.length >= maxUnfinished) return Promise.reject(new TooManyRunsError());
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
    // Ranking is tested against real Postgres (packages/db); this fake only plays back who is
    // visible, so the routes' plumbing can be checked.
    leaderboard: (query) => {
      leaderboardCalls.push(query);
      const viewer = [...users].find(([, u]) => u.id === query.viewerId);
      return Promise.resolve({
        course: query.course ?? null,
        page: query.page,
        pageSize: LEADERBOARD_PAGE_SIZE,
        total: 0,
        rows: [],
        me: viewer
          ? {
              rank: null,
              username: viewer[0],
              points: 0,
              solved: 0,
              hidden: !viewer[1].showOnLeaderboard,
            }
          : null,
      });
    },

    createUser: (username, passwordHash) => {
      if (users.has(username)) return Promise.resolve(null);
      const id = randomUUID();
      users.set(username, { id, passwordHash, showOnLeaderboard: true });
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
      const user = username ? users.get(username) : undefined;
      return Promise.resolve(
        s && username && user
          ? { id: s.userId, username, showOnLeaderboard: user.showOnLeaderboard }
          : null,
      );
    },
    deleteSession: (tokenHash) => {
      sessions.delete(tokenHash);
      return Promise.resolve();
    },
    deleteExpiredSessions: () => Promise.resolve(),
    setShowOnLeaderboard: (userId, show) => {
      const entry = [...users].find(([, u]) => u.id === userId);
      if (!entry) return Promise.resolve(null);
      entry[1].showOnLeaderboard = show;
      return Promise.resolve({ username: entry[0], showOnLeaderboard: show });
    },
  };
  return { store, submissions, users, sessions, leaderboardCalls };
}

/** In-memory stand-in for the BullMQ queue. */
export function fakeQueue() {
  const queued: string[] = [];
  /** Those of `queued` that were queued as guest runs. */
  const guests: string[] = [];
  const queue: RunQueue = {
    enqueue: (id, { guest } = { guest: false }) => {
      queued.push(id);
      if (guest) guests.push(id);
      return Promise.resolve();
    },
    // Every queued job counts as pending: the fake never runs anything.
    pending: () => Promise.resolve(queued.length),
    workers: () => Promise.resolve(1),
    close: () => Promise.resolve(),
  };
  return { queue, queued, guests };
}

/** The app with fake dependencies, plus a helper to sign a user up and get their cookie. */
export function testApp(overrides: Partial<AppDeps> = {}) {
  const db = fakeStore();
  const queue = fakeQueue();
  const app = buildApp({
    runQueue: queue.queue,
    store: db.store,
    maxPendingRuns: 10,
    maxPendingRunsPerUser: 10,
    maxSignupsPerHour: 100,
    guestRunsPerHour: 5,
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
