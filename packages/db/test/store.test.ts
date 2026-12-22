/**
 * The real store against a real Postgres. Set TEST_DATABASE_URL to run (CI does), e.g.
 *   docker run --rm -d -p 127.0.0.1:54329:5432 -e POSTGRES_PASSWORD=test \
 *     -e POSTGRES_DB=racket_practice_test postgres:18-alpine
 *   TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:54329/racket_practice_test npm test -w @rp/db
 */
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { loadProblems, type Problem } from '@rp/problems';
import type { RunResult } from '@rp/shared';
import {
  createDb,
  createStore,
  runMigrations,
  sessions,
  submissions,
  syncProblems,
} from '../src/index.ts';

const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)('database store (real Postgres)', () => {
  const { db, close } = createDb(url ?? '', { max: 2 });
  const store = createStore(db);
  let bank: Problem[];
  let userId: string;

  beforeAll(async () => {
    // This wipes the database, so refuse anything that isn't clearly a test database.
    if (!new URL(url ?? '').pathname.endsWith('_test')) {
      throw new Error('TEST_DATABASE_URL must name a database ending in _test');
    }
    await db.execute(sql`drop schema if exists public cascade`);
    await db.execute(sql`drop schema if exists drizzle cascade`);
    await db.execute(sql`create schema public`);
    await runMigrations(db);
    bank = await loadProblems();
    userId = (await store.createUser('tester', 'not-a-real-hash')) ?? '';
  });

  beforeEach(async () => {
    await syncProblems(db, bank);
  });

  afterAll(async () => {
    await close();
  });

  const okResult = (passed: boolean): RunResult => ({
    status: 'ok',
    output: '',
    outputTruncated: false,
    tests: [{ name: 'a', kind: 'hidden', passed }],
    durationMs: 10,
  });

  describe('problems', () => {
    it('lists every problem in bank order, without solutions', async () => {
      const list = await store.listProblems();
      expect(list.map((p) => p.slug)).toEqual(bank.map((p) => p.slug));
      expect(Object.keys(list[0] ?? {}).sort()).toEqual([
        'difficulty',
        'language',
        'slug',
        'title',
        'topic',
      ]);
    });

    it('returns a problem with only its public tests as examples', async () => {
      const source = bank[0];
      if (!source) throw new Error('empty bank');
      const detail = await store.getProblem(source.slug);
      const publicTests = source.tests.filter((t) => t.kind === 'public');
      expect(detail?.examples).toEqual(publicTests.map(({ name, check }) => ({ name, check })));
      expect(detail?.hiddenTestCount).toBe(source.tests.length - publicTests.length);
      expect(detail?.starterCode).toBe(source.starterCode);
      expect(JSON.stringify(detail)).not.toContain(source.solutionCode.trim());
    });

    it('returns null for an unknown problem', async () => {
      expect(await store.getProblem('no-such-problem')).toBeNull();
      expect(await store.findProblemForRun('no-such-problem')).toBeNull();
    });

    it('syncing again is a no-op', async () => {
      const before = await store.listProblems();
      const summary = await syncProblems(db, bank);
      expect(summary.removed).toEqual([]);
      expect(await store.listProblems()).toEqual(before);
    });

    it('applies edits and removals, keeping old submissions', async () => {
      const [first, second, ...rest] = bank;
      if (!first || !second) throw new Error('bank too small');
      const problem = await store.findProblemForRun(second.slug);
      const id = await store.createSubmission({
        userId,
        problemId: problem?.id ?? null,
        language: second.language,
        code: '(+ 1 2)',
      });

      const edited = { ...first, title: 'Renamed', tests: first.tests.slice(0, 2) };
      const summary = await syncProblems(db, [edited, ...rest]);
      expect(summary.removed).toEqual([second.slug]);
      expect((await store.getProblem(first.slug))?.title).toBe('Renamed');
      expect(await store.getProblem(second.slug)).toBeNull();
      expect(await store.getRunView(id, userId)).toEqual({ id, state: 'queued' });
    });
  });

  describe('submissions', () => {
    const newProblemRun = async () => {
      const slug = bank[0]?.slug ?? '';
      const problem = await store.findProblemForRun(slug);
      if (!problem) throw new Error('missing problem');
      const id = await store.createSubmission({
        userId,
        problemId: problem.id,
        language: problem.language,
        code: '(define x 1)',
      });
      return { id, problem };
    };

    it('creates submissions with random UUIDs, starting queued', async () => {
      const { id } = await newProblemRun();
      const { id: other } = await newProblemRun();
      expect(id).toMatch(/^[0-9a-f-]{36}$/);
      expect(other).not.toBe(id);
      expect(await store.getRunView(id, userId)).toEqual({ id, state: 'queued' });
    });

    it('claims a problem run with all its tests, hidden ones included', async () => {
      const { id } = await newProblemRun();
      const claimed = await store.claimSubmission(id);
      expect(claimed?.tests).toEqual(bank[0]?.tests);
      expect(claimed?.code).toBe('(define x 1)');
      expect((await store.getRunView(id, userId))?.state).toBe('running');
    });

    it('claims a playground run with no tests', async () => {
      const id = await store.createSubmission({
        userId,
        problemId: null,
        language: 'isl',
        code: '1',
      });
      expect(await store.claimSubmission(id)).toMatchObject({ problemId: null, tests: [] });
    });

    it('records the result and whether the problem was solved', async () => {
      const { id } = await newProblemRun();
      const claimed = await store.claimSubmission(id);
      if (!claimed) throw new Error('claim failed');
      await store.finishSubmission(claimed, okResult(true));
      expect(await store.getRunView(id, userId)).toEqual({
        id,
        state: 'done',
        result: okResult(true),
      });

      const [row] = await db
        .select({ passed: submissions.passed, status: submissions.status })
        .from(submissions)
        .where(sql`${submissions.id} = ${id}`);
      expect(row).toEqual({ passed: true, status: 'ok' });
    });

    it('does not claim a finished or failed submission again', async () => {
      const { id } = await newProblemRun();
      await store.markFailed(id);
      expect(await store.claimSubmission(id)).toBeNull();
      expect((await store.getRunView(id, userId))?.state).toBe('failed');
    });

    it('finds submissions stuck in queued or running past a cutoff, oldest first', async () => {
      const age = (id: string, seconds: number) =>
        db.execute(
          sql`update submissions set created_at = now() - make_interval(secs => ${seconds})
              where id = ${id}`,
        );
      const fresh = (await newProblemRun()).id;
      const queued = (await newProblemRun()).id;
      const running = (await newProblemRun()).id;
      const failed = (await newProblemRun()).id;
      await age(queued, 600);
      await age(running, 300);
      await age(failed, 900);
      await store.claimSubmission(running);
      await store.markFailed(failed);

      const stuck = await store.findStuckSubmissions(60_000);
      expect(stuck).toContain(queued);
      expect(stuck).toContain(running);
      expect(stuck).not.toContain(fresh);
      expect(stuck).not.toContain(failed);
      expect(stuck.indexOf(queued)).toBeLessThan(stuck.indexOf(running));
    });

    it('treats malformed and unknown ids as not found', async () => {
      expect(await store.getRunView('1', userId)).toBeNull();
      expect(await store.getRunView("' or 1=1 --", userId)).toBeNull();
      expect(await store.getRunView('00000000-0000-4000-8000-000000000000', userId)).toBeNull();
      expect(await store.claimSubmission('00000000-0000-4000-8000-000000000000')).toBeNull();
    });

    it('rejects invalid states at the database level', async () => {
      const { id } = await newProblemRun();
      const error: unknown = await db
        .execute(sql`update submissions set state = 'hacked' where id = ${id}`)
        .then(
          () => null,
          (err: unknown) => err,
        );
      // Drizzle wraps the driver's error; Postgres's own message is the cause.
      expect(error).toBeInstanceOf(Error);
      expect(String((error as Error).cause)).toMatch(/submissions_state_check/);
    });
  });

  describe('accounts and sessions', () => {
    it('creates a user, and refuses a second one with the same name', async () => {
      const id = await store.createUser('alice', 'hash-a');
      expect(id).toMatch(/^[0-9a-f-]{36}$/);
      expect(await store.createUser('alice', 'hash-b')).toBeNull();
      expect(await store.findUserForLogin('alice')).toEqual({ id, passwordHash: 'hash-a' });
      expect(await store.findUserForLogin('nobody')).toBeNull();
    });

    it('rejects usernames that break the pattern, at the database level', async () => {
      const error = await store.createUser('Bad Name!', 'x').catch((err: unknown) => err);
      expect(String((error as Error).cause)).toMatch(/users_username_check/);
    });

    it('finds a live session, but not an expired or deleted one', async () => {
      const id = (await store.createUser('bob', 'h')) ?? '';
      await store.createSession('live', id, new Date(Date.now() + 60_000));
      await store.createSession('expired', id, new Date(Date.now() - 1_000));
      expect(await store.findSessionUser('live')).toEqual({ id, username: 'bob' });
      expect(await store.findSessionUser('expired')).toBeNull();
      expect(await store.findSessionUser('made-up')).toBeNull();

      await store.deleteExpiredSessions(id);
      const left = await db.select().from(sessions).where(eq(sessions.userId, id));
      expect(left.map((r) => r.tokenHash)).toEqual(['live']);

      await store.deleteSession('live');
      expect(await store.findSessionUser('live')).toBeNull();
    });
  });

  describe('history', () => {
    const solve = async (owner: string, slug: string, passed: boolean) => {
      const problem = await store.findProblemForRun(slug);
      if (!problem) throw new Error('missing problem');
      const id = await store.createSubmission({
        userId: owner,
        problemId: problem.id,
        language: problem.language,
        code: `; attempt ${String(passed)}`,
      });
      const claimed = await store.claimSubmission(id);
      if (!claimed) throw new Error('claim failed');
      await store.finishSubmission(claimed, {
        ...okResult(passed),
        tests: [
          { name: 'mine', kind: 'student', passed: false },
          { name: 'a', kind: 'public', passed: true },
          { name: 'b', kind: 'hidden', passed },
        ],
      });
      return id;
    };

    it("lists a user's runs of one problem, newest first, with test counts", async () => {
      const owner = (await store.createUser('carol', 'h')) ?? '';
      const slug = bank[1]?.slug ?? '';
      const first = await solve(owner, slug, false);
      const second = await solve(owner, slug, true);
      await solve(owner, bank[2]?.slug ?? '', true); // another problem: not listed

      const list = await store.listSubmissions(owner, slug);
      expect(list.map((s) => s.id)).toEqual([second, first]);
      expect(list[0]).toMatchObject({
        state: 'done',
        status: 'ok',
        passed: true,
        testsPassed: 2,
        testsTotal: 2,
      });
      expect(list[1]).toMatchObject({ passed: false, testsPassed: 1, testsTotal: 2 });
      expect(new Date(list[0]?.createdAt ?? '').getTime()).not.toBeNaN();
    });

    it('lists solved problems once each, and only solved ones', async () => {
      const owner = (await store.createUser('dave', 'h')) ?? '';
      const [a, b, c] = bank.map((p) => p.slug);
      await solve(owner, a ?? '', true);
      await solve(owner, a ?? '', true);
      await solve(owner, b ?? '', false);
      await solve(owner, c ?? '', false);
      await solve(owner, c ?? '', true);
      expect((await store.solvedProblemSlugs(owner)).sort()).toEqual([a, c].sort());
    });

    it("never shows one user's submissions to another", async () => {
      const owner = (await store.createUser('erin', 'h')) ?? '';
      const intruder = (await store.createUser('mallory', 'h')) ?? '';
      const slug = bank[0]?.slug ?? '';
      const id = await solve(owner, slug, true);

      expect(await store.getSubmission(id, owner)).toMatchObject({
        id,
        problemSlug: slug,
        code: '; attempt true',
        state: 'done',
      });
      expect(await store.getSubmission(id, intruder)).toBeNull();
      expect(await store.getRunView(id, intruder)).toBeNull();
      expect(await store.listSubmissions(intruder, slug)).toEqual([]);
      expect(await store.solvedProblemSlugs(intruder)).toEqual([]);
    });
  });
});
