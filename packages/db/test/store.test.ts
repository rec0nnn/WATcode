/**
 * The real store against a real Postgres. Set TEST_DATABASE_URL to run (CI does), e.g.
 *   docker run --rm -d -p 127.0.0.1:54329:5432 -e POSTGRES_PASSWORD=test \
 *     -e POSTGRES_DB=racket_practice_test postgres:18-alpine
 *   TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:54329/racket_practice_test npm test -w @rp/db
 */
import { eq, isNull, sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { loadProblems, type Problem } from '@rp/problems';
import type { RunResult } from '@rp/shared';
import {
  createDb,
  createStore,
  runMigrations,
  problems,
  sessions,
  solves,
  submissions,
  syncProblems,
  TooManyRunsError,
  users,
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

  it('ping resolves while the database answers', async () => {
    await expect(store.ping()).resolves.toBeUndefined();
  });

  describe('problems', () => {
    it('lists every problem in bank order, without solutions', async () => {
      const list = await store.listProblems();
      expect(list.map((p) => p.slug)).toEqual(bank.map((p) => p.slug));
      expect(Object.keys(list[0] ?? {}).sort()).toEqual([
        'course',
        'difficulty',
        'language',
        'points',
        'slug',
        'title',
        'topics',
      ]);
    });

    it('returns each problem with its course, points and topics, primary first', async () => {
      const list = await store.listProblems();
      expect(list.map((p) => [p.slug, p.course, p.points, p.topics])).toEqual(
        bank.map((p) => [p.slug, p.course, p.points, p.topics]),
      );
      expect(list.some((p) => p.topics.length > 1)).toBe(true);
      const multi = bank.find((p) => p.topics.length > 1);
      expect((await store.getProblem(multi?.slug ?? ''))?.topics).toEqual(multi?.topics);
    });

    it('rejects points outside the band for the difficulty, at the database level', async () => {
      const slug = bank.find((p) => p.difficulty === 'easy')?.slug ?? '';
      for (const points of [25, 12, 0]) {
        const error = await db
          .execute(sql`update problems set points = ${points} where slug = ${slug}`)
          .catch((err: unknown) => err);
        expect(String((error as Error).cause), String(points)).toMatch(/problems_points_check/);
      }
    });

    it('returns a problem with only its public tests as examples', async () => {
      const source = bank[0];
      if (!source) throw new Error('empty bank');
      const detail = await store.getProblem(source.slug);
      const publicTests = source.tests.filter((t) => t.kind === 'public');
      // Each example is its public test without the kind.
      expect(detail?.examples).toEqual(
        publicTests.map((t) => Object.fromEntries(Object.entries(t).filter(([k]) => k !== 'kind'))),
      );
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

  describe('C and C++ problems', () => {
    const cProblem: Problem = {
      slug: 'zz-store-twice',
      course: 'cs136',
      topics: ['c-basics'],
      title: 'Twice',
      difficulty: 'easy',
      points: 10,
      language: 'c',
      order: 1,
      descriptionMd: 'Double it.',
      starterCode: 'int twice(int n) { return n; }\n',
      solutionCode: 'int twice(int n) { return 2 * n; } /* REFERENCE */\n',
      supportCode: '#pragma once\nint twice(int n);\n',
      efficiency: false,
      wrongSolutions: [],
      tests: [
        { name: 'one', kind: 'public', call: 'printf("%d", twice(1));', expected: '2' },
        { name: 'input', kind: 'public', call: 'twice_input();', expected: '8', stdin: '4' },
        { name: 'secret', kind: 'hidden', call: 'printf("%d", twice(21));', expected: 'SECRET42' },
      ],
    };

    it('stores support code and output tests, and shows only the public ones', async () => {
      await syncProblems(db, [...bank, cProblem]);
      const detail = await store.getProblem(cProblem.slug);
      expect(detail).toMatchObject({ language: 'c', supportCode: cProblem.supportCode });
      expect(detail?.examples).toEqual([
        { name: 'one', call: 'printf("%d", twice(1));', expected: '2' },
        { name: 'input', call: 'twice_input();', expected: '8', stdin: '4' },
      ]);
      expect(detail?.hiddenTestCount).toBe(1);
      const json = JSON.stringify(detail);
      expect(json).not.toContain('SECRET42');
      expect(json).not.toContain('twice(21)');
      expect(json).not.toContain('REFERENCE');
    });

    it('Racket problems have no support code', async () => {
      const detail = await store.getProblem(bank[0]?.slug ?? '');
      expect(detail).not.toHaveProperty('supportCode');
    });

    it('claims a C run with its course, support code and every test', async () => {
      await syncProblems(db, [...bank, cProblem]);
      const problem = await store.findProblemForRun(cProblem.slug);
      if (!problem) throw new Error('missing problem');
      const id = await store.createSubmission({
        userId,
        problemId: problem.id,
        language: 'c',
        code: 'int twice(int n) { return 2 * n; }',
      });
      expect(await store.claimSubmission(id)).toMatchObject({
        course: 'cs136',
        language: 'c',
        support: cProblem.supportCode,
        tests: cProblem.tests,
      });
    });

    it('a Playground run has no course or support code', async () => {
      const id = await store.createSubmission({
        userId,
        problemId: null,
        language: 'cpp',
        code: 'int main() {}',
      });
      expect(await store.claimSubmission(id)).toMatchObject({
        course: null,
        support: null,
        tests: [],
      });
    });

    it('refuses a test row with both shapes, or neither', async () => {
      await syncProblems(db, [...bank, cProblem]);
      const [row] = await db
        .select({ id: problems.id })
        .from(problems)
        .where(eq(problems.slug, cProblem.slug));
      for (const shape of [
        sql`'(check-expect 1 1)', 'f();', '1'`,
        sql`null, null, null`,
        sql`null, 'f();', null`,
      ]) {
        const error = await db
          .execute(
            sql`insert into problem_tests (problem_id, position, name, kind, "check", "call", expected)
                      values (${row?.id}, 99, 'bad', 'public', ${shape})`,
          )
          .catch((err: unknown) => err);
        expect(String((error as Error).cause)).toMatch(/problem_tests_shape_check/);
      }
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
      expect(await store.getRunView(id, userId)).toMatchObject({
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

    describe('guest runs', () => {
      const submit = (on = store, maxUnfinished = 3) =>
        on.createSubmission(
          { userId: null, problemId: null, language: 'bsl', code: '1' },
          { maxUnfinished },
        );
      const finishAll = () =>
        db.update(submissions).set({ state: 'failed' }).where(isNull(submissions.userId));
      beforeEach(finishAll);

      it('belong to nobody: found by id alone when signed out, and never by an account', async () => {
        const id = await submit();
        expect(await store.getRunView(id, null)).toEqual({ id, state: 'queued' });
        expect(await store.getRunView(id, userId)).toBeNull();
        expect(await store.getSubmission(id, userId)).toBeNull();
        const { id: mine } = await newProblemRun();
        expect(await store.getRunView(mine, null)).toBeNull();
      });

      it('keep their result but earn no solve', async () => {
        const slug = bank[0]?.slug ?? '';
        const problem = await store.findProblemForRun(slug);
        if (!problem) throw new Error('missing problem');
        const before = await db.$count(solves);
        const id = await store.createSubmission({
          userId: null,
          problemId: problem.id,
          language: problem.language,
          code: '1',
        });
        const claimed = await store.claimSubmission(id);
        if (!claimed) throw new Error('claim failed');
        await store.finishSubmission(claimed, okResult(true));
        const view = await store.getRunView(id, null);
        expect(view).toMatchObject({ state: 'done', result: { status: 'ok' } });
        expect(view).not.toHaveProperty('pointsEarned');
        expect(await db.$count(solves)).toBe(before);
      });

      it('share one limit, even arriving at once on separate connections', async () => {
        const pool = createDb(url ?? '', { max: 10 });
        try {
          const racing = createStore(pool.db);
          const results = await Promise.allSettled(
            Array.from({ length: 10 }, () => submit(racing)),
          );
          expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(3);
          await expect(submit()).rejects.toBeInstanceOf(TooManyRunsError);
        } finally {
          await pool.close();
        }
        // Accounts have their own limits.
        await expect(
          store.createSubmission(
            { userId: await newOwner(), problemId: null, language: 'bsl', code: '1' },
            { maxUnfinished: 1 },
          ),
        ).resolves.toMatch(/^[0-9a-f-]{36}$/);
      });

      const newOwner = async () => (await store.createUser('guest-neighbour', 'hash')) ?? '';
    });

    describe('with a limit on unfinished runs per user', () => {
      const submit = (owner: string, on = store) =>
        on.createSubmission(
          { userId: owner, problemId: null, language: 'bsl', code: '1' },
          { maxUnfinished: 3 },
        );
      const newUser = async (name: string) => (await store.createUser(name, 'hash')) ?? '';

      it('refuses one more while that many are queued or running, and stores nothing', async () => {
        const owner = await newUser('limit-one');
        const ids = [await submit(owner), await submit(owner), await submit(owner)];
        await store.claimSubmission(ids[0] ?? '');
        await expect(submit(owner)).rejects.toBeInstanceOf(TooManyRunsError);
        const rows = await db.select().from(submissions).where(eq(submissions.userId, owner));
        expect(rows).toHaveLength(3);
      });

      it('makes room again as runs finish or fail', async () => {
        const owner = await newUser('limit-room');
        const first = await submit(owner);
        const second = await submit(owner);
        await submit(owner);
        const claimed = await store.claimSubmission(first);
        if (!claimed) throw new Error('claim failed');
        await store.finishSubmission(claimed, okResult(true));
        await submit(owner);
        await expect(submit(owner)).rejects.toBeInstanceOf(TooManyRunsError);
        await store.markFailed(second);
        await submit(owner);
      });

      it("never counts another user's runs", async () => {
        const [busy, idle] = [await newUser('limit-busy'), await newUser('limit-idle')];
        for (let i = 0; i < 3; i++) await submit(busy);
        await expect(submit(idle)).resolves.toMatch(/^[0-9a-f-]{36}$/);
      });

      it('holds when many arrive at once on separate connections', async () => {
        const owner = await newUser('limit-race');
        const pool = createDb(url ?? '', { max: 10 });
        try {
          const racing = createStore(pool.db);
          const results = await Promise.allSettled(
            Array.from({ length: 20 }, () => submit(owner, racing)),
          );
          expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(3);
        } finally {
          await pool.close();
        }
      });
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
      expect(await store.findUserForLogin('alice')).toEqual({
        id,
        passwordHash: 'hash-a',
        showOnLeaderboard: true,
      });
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
      expect(await store.findSessionUser('live')).toEqual({
        id,
        username: 'bob',
        showOnLeaderboard: true,
      });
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

  describe('solves and the leaderboard', () => {
    /** Run `code` for `owner` on `slug` and finish it as passed or failed. */
    const run = async (owner: string, slug: string, passed: boolean) => {
      const problem = await store.findProblemForRun(slug);
      if (!problem) throw new Error(`missing problem ${slug}`);
      const id = await store.createSubmission({
        userId: owner,
        problemId: problem.id,
        language: problem.language,
        code: '; attempt',
      });
      const claimed = await store.claimSubmission(id);
      if (!claimed) throw new Error('claim failed');
      await store.finishSubmission(claimed, okResult(passed));
      return { id, claimed };
    };
    const solveRows = (owner: string) => db.select().from(solves).where(eq(solves.userId, owner));
    const user = async (name: string) => {
      const id = await store.createUser(name, 'h');
      if (!id) throw new Error(`user ${name} exists`);
      return id;
    };
    /** Give `owner` a solve of `slug` at a fixed time, straight into the table. */
    const grant = async (owner: string, slug: string, at: string) => {
      const [p] = await db
        .select({ id: problems.id })
        .from(problems)
        .where(eq(problems.slug, slug));
      if (!p) throw new Error(`missing problem ${slug}`);
      await db.insert(solves).values({ userId: owner, problemId: p.id, solvedAt: new Date(at) });
    };
    const pointsOf = (slug: string) => bank.find((p) => p.slug === slug)?.points ?? NaN;
    const board = (viewerId: string | null = null, page = 1, course?: 'cs135' | 'cs136') =>
      store.leaderboard({ page, viewerId, ...(course ? { course } : {}) });
    const slugs = () => bank.map((p) => p.slug);

    beforeEach(async () => {
      // Each test starts with no solves and only the shared tester account.
      await db.delete(solves);
      await db.execute(sql`delete from users where id <> ${userId}`);
    });

    it('only the run that first solved a problem reports the points it earned', async () => {
      const ann = await user('ann');
      const slug = slugs()[0] ?? '';
      const failed = await run(ann, slug, false);
      const first = await run(ann, slug, true);
      const again = await run(ann, slug, true);
      expect(await store.getRunView(failed.id, ann)).not.toHaveProperty('pointsEarned');
      expect(await store.getRunView(first.id, ann)).toMatchObject({ pointsEarned: pointsOf(slug) });
      expect(await store.getRunView(again.id, ann)).not.toHaveProperty('pointsEarned');
    });

    it('records one solve for the first passing run, and never a second', async () => {
      const owner = await user('solver');
      const [slug = ''] = slugs();
      await run(owner, slug, false);
      expect(await solveRows(owner)).toEqual([]);

      const first = await run(owner, slug, true);
      await run(owner, slug, true);
      const rows = await solveRows(owner);
      expect(rows).toHaveLength(1);
      expect(rows[0]?.submissionId).toBe(first.id);

      const me = (await board(owner)).me;
      expect(me).toMatchObject({ points: pointsOf(slug), solved: 1, rank: 1 });
    });

    it('a retried finish of the same submission adds nothing', async () => {
      const owner = await user('retry');
      const [slug = ''] = slugs();
      const { claimed } = await run(owner, slug, true);
      await store.finishSubmission(claimed, okResult(true));
      await store.finishSubmission(claimed, okResult(true));
      expect(await solveRows(owner)).toHaveLength(1);
      expect((await board(owner)).me?.points).toBe(pointsOf(slug));
    });

    it('concurrent passing finishes on separate connections leave exactly one solve', async () => {
      const owner = await user('racer');
      const [slug = ''] = slugs();
      const problem = await store.findProblemForRun(slug);
      if (!problem) throw new Error('missing problem');
      // A second pool, so the finishes really run on different connections at once.
      const pool = createDb(url ?? '', { max: 6 });
      try {
        const racing = createStore(pool.db);
        const claimed = await Promise.all(
          Array.from({ length: 5 }, async () => {
            const id = await store.createSubmission({
              userId: owner,
              problemId: problem.id,
              language: problem.language,
              code: '; race',
            });
            const c = await store.claimSubmission(id);
            if (!c) throw new Error('claim failed');
            return c;
          }),
        );
        // Five different submissions, plus the first one finishing twice more.
        const [firstClaim] = claimed;
        if (!firstClaim) throw new Error('no claims');
        await Promise.all(
          [...claimed, firstClaim, firstClaim].map((c) =>
            racing.finishSubmission(c, okResult(true)),
          ),
        );
      } finally {
        await pool.close();
      }
      const rows = await solveRows(owner);
      expect(rows).toHaveLength(1);
      expect((await board(owner)).me).toMatchObject({ points: pointsOf(slug), solved: 1 });
    });

    it('failing runs and playground runs never score', async () => {
      const owner = await user('nope');
      await run(owner, slugs()[0] ?? '', false);
      const id = await store.createSubmission({
        userId: owner,
        problemId: null,
        language: 'isl',
        code: '1',
      });
      const claimed = await store.claimSubmission(id);
      if (!claimed) throw new Error('claim failed');
      await store.finishSubmission(claimed, okResult(true));
      expect(await solveRows(owner)).toEqual([]);
      expect(await store.solvedProblemSlugs(owner)).toEqual([]);
      expect((await board(owner)).me).toEqual({
        rank: null,
        username: 'nope',
        points: 0,
        solved: 0,
        hidden: false,
      });
      expect((await board()).rows).toEqual([]);
    });

    it('breaks ties by who reached the score first, then by username', async () => {
      // Two problems with the same points, so everyone below scores the same.
      const byPoints = new Map<number, string[]>();
      for (const p of bank) byPoints.set(p.points, [...(byPoints.get(p.points) ?? []), p.slug]);
      const [a = '', b = ''] = [...byPoints.values()].find((s) => s.length >= 2) ?? [];
      const top = bank.find((p) => p.points > pointsOf(a) * 2)?.slug ?? '';

      const leader = await user('zed');
      const early = await user('yan');
      const tieB = await user('bea');
      const tieA = await user('abe');
      await grant(leader, top, '2026-01-05T00:00:00Z'); // most points, despite the latest time
      await grant(early, a, '2026-01-01T00:00:00Z');
      for (const u of [tieA, tieB]) await grant(u, b, '2026-01-02T00:00:00Z');

      const { rows, total } = await board();
      expect(rows.map((r) => [r.rank, r.username])).toEqual([
        [1, 'zed'],
        [2, 'yan'],
        [3, 'abe'],
        [4, 'bea'],
      ]);
      expect(total).toBe(4);
      expect(rows[1]?.points).toBe(rows[2]?.points);
    });

    it('pages 50 at a time and still returns the viewer when they are off the page', async () => {
      const [slug = ''] = slugs();
      const ids: string[] = [];
      for (let i = 0; i < 55; i++) {
        const id = await user(`p${String(i).padStart(2, '0')}`);
        // p00 solved first, so the board runs p00..p54.
        await grant(id, slug, new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString());
        ids.push(id);
      }
      const first = await board(ids[52] ?? null);
      expect(first.rows).toHaveLength(50);
      expect(first.rows[0]).toMatchObject({ rank: 1, username: 'p00' });
      expect(first.total).toBe(55);
      expect(first.me).toMatchObject({ rank: 53, username: 'p52' });

      const second = await board(null, 2);
      expect(second.rows.map((r) => r.rank)).toEqual([51, 52, 53, 54, 55]);
      expect(second.me).toBeNull();

      const past = await board(null, 3);
      expect(past.rows).toEqual([]);
      expect(past.total).toBe(55);
    });

    it('leaves hidden users off everyone else’s board, but shows them their own rank', async () => {
      const [a = '', b = ''] = slugs();
      const first = await user('first');
      const hidden = await user('hidden');
      const third = await user('third');
      await grant(first, a, '2026-01-01T00:00:00Z');
      await grant(first, b, '2026-01-01T00:00:01Z');
      await grant(hidden, a, '2026-01-01T00:00:00Z');
      await grant(hidden, b, '2026-01-01T00:00:02Z');
      await grant(third, a, '2026-01-01T00:00:00Z');
      expect(await store.setShowOnLeaderboard(hidden, false)).toEqual({
        username: 'hidden',
        showOnLeaderboard: false,
      });

      const seenByThird = await board(third);
      expect(seenByThird.rows.map((r) => r.username)).toEqual(['first', 'third']);
      expect(seenByThird.total).toBe(2);
      expect(seenByThird.me).toMatchObject({ rank: 2, hidden: false });
      expect(JSON.stringify(await board())).not.toContain('hidden');

      const seenByHidden = await board(hidden);
      expect(seenByHidden.rows.map((r) => r.username)).toEqual(['first', 'third']);
      expect(seenByHidden.me).toEqual({
        rank: 2,
        username: 'hidden',
        points: pointsOf(a) + pointsOf(b),
        solved: 2,
        hidden: true,
      });

      // Showing again puts them back where they belong.
      await store.setShowOnLeaderboard(hidden, true);
      expect((await board()).rows.map((r) => r.username)).toEqual(['first', 'hidden', 'third']);
    });

    it('scores each course separately, and overall across all of them', async () => {
      const [slug = ''] = slugs();
      // A CS 136 problem, written straight to the table (the loader can't make C problems yet).
      const [c136] = await db
        .insert(problems)
        .values({
          slug: 'c-only-test-problem',
          title: 'C test',
          course: 'cs136',
          difficulty: 'hard',
          points: 100,
          language: 'bsl',
          position: 999,
          descriptionMd: 'x',
          starterCode: '',
          solutionCode: '',
        })
        .returning({ id: problems.id });
      if (!c136) throw new Error('insert failed');
      const racket = await user('racketeer');
      const both = await user('both');
      await grant(racket, slug, '2026-01-01T00:00:00Z');
      await grant(both, slug, '2026-01-02T00:00:00Z');
      await db.insert(solves).values({ userId: both, problemId: c136.id });

      const overall = await board(racket);
      expect(overall.course).toBeNull();
      expect(overall.rows.map((r) => [r.username, r.points, r.solved])).toEqual([
        ['both', pointsOf(slug) + 100, 2],
        ['racketeer', pointsOf(slug), 1],
      ]);

      const cs136 = await board(racket, 1, 'cs136');
      expect(cs136.course).toBe('cs136');
      expect(cs136.rows.map((r) => [r.username, r.points])).toEqual([['both', 100]]);
      expect(cs136.me).toMatchObject({ rank: null, points: 0, solved: 0 });

      const cs135 = await board(null, 1, 'cs135');
      expect(cs135.rows.map((r) => [r.username, r.points])).toEqual([
        ['racketeer', pointsOf(slug)],
        ['both', pointsOf(slug)],
      ]);
    });

    it('rebalancing a problem’s points corrects every score at once', async () => {
      const [first, ...rest] = bank;
      if (!first) throw new Error('empty bank');
      const owner = await user('rebalanced');
      await grant(owner, first.slug, '2026-01-01T00:00:00Z');
      const band = { easy: 20, medium: 45, hard: 100 }[first.difficulty];
      await syncProblems(db, [{ ...first, points: band }, ...rest]);
      expect((await board(owner)).me?.points).toBe(band);
    });

    it('removing a problem from the bank removes its solves and its points', async () => {
      const [first, second, ...rest] = bank;
      if (!first || !second) throw new Error('bank too small');
      const owner = await user('orphaned');
      await grant(owner, first.slug, '2026-01-01T00:00:00Z');
      await grant(owner, second.slug, '2026-01-01T00:00:01Z');
      await syncProblems(db, [first, ...rest]);
      expect(await store.solvedProblemSlugs(owner)).toEqual([first.slug]);
      expect((await board(owner)).me).toMatchObject({ points: first.points, solved: 1 });
    });

    it('deleting a user removes their solves', async () => {
      const owner = await user('leaver');
      await grant(owner, slugs()[0] ?? '', '2026-01-01T00:00:00Z');
      await db.delete(users).where(eq(users.id, owner));
      expect(await solveRows(owner)).toEqual([]);
    });

    it('updates the visibility setting, and the session sees it', async () => {
      const owner = await user('shy');
      await store.createSession('shy-token', owner, new Date(Date.now() + 60_000));
      expect((await store.findSessionUser('shy-token'))?.showOnLeaderboard).toBe(true);
      await store.setShowOnLeaderboard(owner, false);
      expect((await store.findSessionUser('shy-token'))?.showOnLeaderboard).toBe(false);
      expect(
        await store.setShowOnLeaderboard('00000000-0000-4000-8000-000000000000', true),
      ).toBeNull();
    });
  });
});
