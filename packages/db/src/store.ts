/**
 * Every query the API and worker make, behind two small interfaces. Routes and the worker
 * depend on the interfaces, so API tests use an in-memory fake, while the real implementation
 * is tested against a real Postgres (test/store.test.ts).
 */
import { and, asc, desc, eq, gt, inArray, isNull, lt, lte, sql } from 'drizzle-orm';
import {
  isOutputTest,
  isSolved,
  LEADERBOARD_PAGE_SIZE,
  type AuthUser,
  type CourseId,
  type LeaderboardResponse,
  type LanguageLevel,
  type ProblemDetail,
  type ProblemExample,
  type ProblemSummary,
  type ProblemTest,
  type RunResult,
  type RunView,
  type SubmissionDetail,
  type SubmissionSummary,
} from '@rp/shared';
import type { Db } from './client.ts';
import {
  problems,
  problemTests,
  problemTopics,
  sessions,
  solves,
  submissions,
  users,
} from './schema.ts';

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The key of the advisory lock that makes guest runs count themselves one at a time. */
const GUEST_RUNS_LOCK = 0x677565;

/** The user, or all guests together, already have as many unfinished runs as they may have. */
export class TooManyRunsError extends Error {
  constructor() {
    super('too many unfinished runs');
    this.name = 'TooManyRunsError';
  }
}

/** Submissions of one user, or with null, of guests. */
const ownedBy = (userId: string | null) =>
  userId === null ? isNull(submissions.userId) : eq(submissions.userId, userId);

/** What the HTTP API needs. */
export interface ApiStore {
  /** Resolves if the database answers. */
  ping(): Promise<void>;
  listProblems(): Promise<ProblemSummary[]>;
  getProblem(slug: string): Promise<ProblemDetail | null>;
  /** The problem a run is for: its id and the language it must be run in. */
  findProblemForRun(slug: string): Promise<{ id: number; language: LanguageLevel } | null>;
  /**
   * Store a new run, queued. With `maxUnfinished`, throws TooManyRunsError and stores nothing if
   * the user already has that many queued or running. A null `userId` is a guest run; all guests
   * share one limit.
   */
  createSubmission(
    input: {
      userId: string | null;
      problemId: number | null;
      language: LanguageLevel;
      code: string;
    },
    limit?: { maxUnfinished: number },
  ): Promise<string>;
  /**
   * Every read of a submission takes the reader's user id and only matches their own rows, so
   * someone else's run is "not found", exactly like one that doesn't exist.
   */
  /**
   * A null `userId` (signed out) finds only guest runs. Those belong to nobody, so whoever holds
   * the unguessable id can see the result; the code is never part of it.
   */
  getRunView(id: string, userId: string | null): Promise<RunView | null>;
  markFailed(id: string): Promise<void>;
  /** The user's runs of one problem, newest first. */
  listSubmissions(
    userId: string,
    problemSlug: string,
    limit?: number,
  ): Promise<SubmissionSummary[]>;
  getSubmission(id: string, userId: string): Promise<SubmissionDetail | null>;
  /** Slugs of the problems the user has solved at least once. */
  solvedProblemSlugs(userId: string): Promise<string[]>;
  /**
   * One page of the leaderboard, overall or for one course. Only people who chose to appear are
   * ranked. `viewerId` adds the viewer's own standing, even when they are hidden or off the page.
   */
  leaderboard(query: {
    course?: CourseId;
    page: number;
    viewerId: string | null;
  }): Promise<LeaderboardResponse>;
}

/** Accounts and sessions. */
export interface AuthStore {
  /** The new user's id, or null if the username is taken. */
  createUser(username: string, passwordHash: string): Promise<string | null>;
  findUserForLogin(
    username: string,
  ): Promise<{ id: string; passwordHash: string; showOnLeaderboard: boolean } | null>;
  createSession(tokenHash: string, userId: string, expiresAt: Date): Promise<void>;
  /** The session's user, if the session exists and hasn't expired. */
  findSessionUser(tokenHash: string): Promise<(AuthUser & { id: string }) | null>;
  deleteSession(tokenHash: string): Promise<void>;
  /** Housekeeping on each sign-in, so a user's dead sessions don't pile up. */
  deleteExpiredSessions(userId: string): Promise<void>;
  /** The updated user, or null if they no longer exist. */
  setShowOnLeaderboard(userId: string, show: boolean): Promise<AuthUser | null>;
}

/** A submission, ready to run. */
export interface ClaimedSubmission {
  id: string;
  problemId: number | null;
  /** The problem's course (it decides how C and C++ are built); null for the Playground. */
  course: CourseId | null;
  language: LanguageLevel;
  code: string;
  /** C and C++: the problem's support.h, if it has one. */
  support: string | null;
  tests: ProblemTest[];
}

const testColumns = {
  name: problemTests.name,
  kind: problemTests.kind,
  check: problemTests.check,
  call: problemTests.call,
  expected: problemTests.expected,
  stdin: problemTests.stdin,
};

/** A problem_tests row as the test it stores (the shape CHECK guarantees one of the two). */
function toProblemTest(row: {
  name: string;
  kind: 'public' | 'hidden';
  check: string | null;
  call: string | null;
  expected: string | null;
  stdin: string | null;
}): ProblemTest {
  const { name, kind } = row;
  if (row.call !== null) {
    return {
      name,
      kind,
      call: row.call,
      expected: row.expected ?? '',
      ...(row.stdin === null ? {} : { stdin: row.stdin }),
    };
  }
  return { name, kind, check: row.check ?? '' };
}

/** A public test as a worked example: what the problem page shows. */
function toExample(test: ProblemTest): ProblemExample {
  return isOutputTest(test)
    ? {
        name: test.name,
        call: test.call,
        expected: test.expected,
        ...(test.stdin === undefined ? {} : { stdin: test.stdin }),
      }
    : { name: test.name, check: test.check };
}

/** What the worker needs. */
export interface WorkerStore {
  /** Mark a submission running and load what's needed to run it; null if there's nothing to run. */
  claimSubmission(id: string): Promise<ClaimedSubmission | null>;
  finishSubmission(submission: ClaimedSubmission, result: RunResult): Promise<void>;
  markFailed(id: string): Promise<void>;
  /**
   * Submissions still queued or running more than `olderThanMs` after they were created, oldest
   * first. Candidates for the reaper, which checks whether a job still exists for each.
   */
  findStuckSubmissions(olderThanMs: number, limit?: number): Promise<string[]>;
}

const summaryColumns = {
  slug: problems.slug,
  title: problems.title,
  course: problems.course,
  // Primary topic first. A correlated subquery keeps this one query for the whole list.
  topics: sql<string[]>`array(
    select ${problemTopics.topic} from ${problemTopics}
    where ${problemTopics.problemId} = ${problems.id}
    order by ${problemTopics.position})`,
  difficulty: problems.difficulty,
  points: problems.points,
  language: problems.language,
};

/**
 * Each user's score: points summed over their solves (optionally in one course), how many they
 * solved, and when they reached that score (their latest solve), which breaks ties.
 */
const scoresCte = (course: CourseId | undefined) => sql`scores as (
  select s.user_id, sum(p.points)::int as points, count(*)::int as solved,
         max(s.solved_at) as reached_at
  from ${solves} s join ${problems} p on p.id = s.problem_id
  ${course === undefined ? sql`` : sql`where p.course = ${course}`}
  group by s.user_id
)`;

/** Problem tests (not the student's own) that passed, out of how many. */
function problemTestCounts(result: RunResult | null) {
  const tests = (result?.tests ?? []).filter((t) => t.kind !== 'student');
  return { testsPassed: tests.filter((t) => t.passed).length, testsTotal: tests.length };
}

export function createStore(db: Db): ApiStore & WorkerStore & AuthStore {
  const markFailed = async (id: string) => {
    await db
      .update(submissions)
      .set({ state: 'failed', finishedAt: sql`now()` })
      .where(and(eq(submissions.id, id), inArray(submissions.state, ['queued', 'running'])));
  };

  return {
    async ping() {
      await db.execute(sql`select 1`);
    },

    listProblems: () => db.select(summaryColumns).from(problems).orderBy(asc(problems.position)),

    async getProblem(slug) {
      const [problem] = await db
        .select({
          ...summaryColumns,
          id: problems.id,
          descriptionMd: problems.descriptionMd,
          starterCode: problems.starterCode,
          supportCode: problems.supportCode,
        })
        .from(problems)
        .where(eq(problems.slug, slug));
      if (!problem) return null;
      const { id: problemId, supportCode, ...detail } = problem;

      const rows = await db
        .select(testColumns)
        .from(problemTests)
        .where(eq(problemTests.problemId, problemId))
        .orderBy(asc(problemTests.position));

      return {
        ...detail,
        ...(supportCode === null ? {} : { supportCode }),
        // Public tests double as worked examples; hidden ones are only counted, and nothing of
        // theirs (code or expected output) leaves this function.
        examples: rows.filter((t) => t.kind === 'public').map((t) => toExample(toProblemTest(t))),
        hiddenTestCount: rows.filter((t) => t.kind === 'hidden').length,
      };
    },

    async findProblemForRun(slug) {
      const [row] = await db
        .select({ id: problems.id, language: problems.language })
        .from(problems)
        .where(eq(problems.slug, slug));
      return row ?? null;
    },

    createSubmission(input, limit) {
      return db.transaction(async (tx) => {
        if (limit) {
          // Lock the user's row, so their simultaneous requests are counted one at a time and
          // can't all slip in under the limit. Nobody else's requests wait. Guests have no row,
          // so they take turns on an advisory lock, released with the transaction.
          if (input.userId === null) {
            await tx.execute(sql`select pg_advisory_xact_lock(${GUEST_RUNS_LOCK})`);
          } else {
            await tx
              .select({ id: users.id })
              .from(users)
              .where(eq(users.id, input.userId))
              .for('no key update');
          }
          const unfinished = await tx.$count(
            submissions,
            and(ownedBy(input.userId), inArray(submissions.state, ['queued', 'running'])),
          );
          if (unfinished >= limit.maxUnfinished) throw new TooManyRunsError();
        }
        const [row] = await tx.insert(submissions).values(input).returning({ id: submissions.id });
        if (!row) throw new Error('insert returned no row');
        return row.id;
      });
    },

    async getRunView(id, userId) {
      if (!UUID_PATTERN.test(id)) return null;
      // A solve remembers the submission that earned it, so only that run reports the points.
      const [row] = await db
        .select({
          id: submissions.id,
          state: submissions.state,
          result: submissions.result,
          pointsEarned: problems.points,
        })
        .from(submissions)
        .leftJoin(solves, eq(solves.submissionId, submissions.id))
        .leftJoin(problems, eq(problems.id, solves.problemId))
        .where(and(eq(submissions.id, id), ownedBy(userId)));
      if (!row) return null;
      return {
        id: row.id,
        state: row.state,
        ...(row.result ? { result: row.result } : {}),
        ...(row.pointsEarned === null ? {} : { pointsEarned: row.pointsEarned }),
      };
    },

    markFailed,

    async listSubmissions(userId, problemSlug, limit = 20) {
      const rows = await db
        .select({
          id: submissions.id,
          createdAt: submissions.createdAt,
          state: submissions.state,
          status: submissions.status,
          passed: submissions.passed,
          result: submissions.result,
        })
        .from(submissions)
        .innerJoin(problems, eq(problems.id, submissions.problemId))
        .where(and(eq(submissions.userId, userId), eq(problems.slug, problemSlug)))
        .orderBy(desc(submissions.createdAt))
        .limit(limit);
      return rows.map(({ result, createdAt, ...row }) => ({
        ...row,
        createdAt: createdAt.toISOString(),
        ...problemTestCounts(result),
      }));
    },

    async getSubmission(id, userId) {
      if (!UUID_PATTERN.test(id)) return null;
      const [row] = await db
        .select({
          id: submissions.id,
          problemSlug: problems.slug,
          language: submissions.language,
          code: submissions.code,
          createdAt: submissions.createdAt,
          state: submissions.state,
          result: submissions.result,
        })
        .from(submissions)
        .leftJoin(problems, eq(problems.id, submissions.problemId))
        .where(and(eq(submissions.id, id), eq(submissions.userId, userId)));
      if (!row) return null;
      const { result, createdAt, ...rest } = row;
      return {
        ...rest,
        createdAt: createdAt.toISOString(),
        ...(result ? { result } : {}),
      };
    },

    async solvedProblemSlugs(userId) {
      const rows = await db
        .select({ slug: problems.slug })
        .from(solves)
        .innerJoin(problems, eq(problems.id, solves.problemId))
        .where(eq(solves.userId, userId));
      return rows.map((r) => r.slug);
    },

    async leaderboard({ course, page, viewerId }) {
      const offset = (page - 1) * LEADERBOARD_PAGE_SIZE;
      // Ties: higher points first, then whoever reached that score first, then username. The
      // username compares bytewise ("C"), so the order doesn't depend on the server's locale.
      const rows = await db.execute<{
        rank: number;
        username: string;
        points: number;
        solved: number;
        total: number;
      }>(sql`
        with ${scoresCte(course)},
        ranked as (
          select u.username, sc.points, sc.solved,
                 row_number() over (
                   order by sc.points desc, sc.reached_at asc, u.username collate "C" asc
                 )::int as rank,
                 count(*) over ()::int as total
          from scores sc join ${users} u on u.id = sc.user_id
          where u.show_on_leaderboard
        )
        select * from ranked
        where rank > ${offset} and rank <= ${offset + LEADERBOARD_PAGE_SIZE}
        order by rank`);

      let total = rows[0]?.total;
      if (total === undefined) {
        // An empty page (past the end) still reports how many are ranked.
        const [count] = await db.execute<{ total: number }>(sql`
          with ${scoresCte(course)}
          select count(*)::int as total
          from scores sc join ${users} u on u.id = sc.user_id
          where u.show_on_leaderboard`);
        total = count?.total ?? 0;
      }

      let me: LeaderboardResponse['me'] = null;
      if (viewerId !== null) {
        // The viewer's rank is 1 + how many visible people are ahead of them, by the same order
        // as above. For a visible viewer that is their row's rank; a hidden one sees where they
        // would be without being added to anyone else's board.
        const [row] = await db.execute<{
          username: string;
          hidden: boolean;
          points: number | null;
          solved: number | null;
          rank: number | null;
        }>(sql`
          with ${scoresCte(course)},
          mine as (select * from scores where user_id = ${viewerId})
          select u.username, not u.show_on_leaderboard as hidden, m.points, m.solved,
                 case when m.user_id is null then null else 1 + (
                   select count(*)::int
                   from scores sc join ${users} v on v.id = sc.user_id
                   where v.show_on_leaderboard and v.id <> u.id and (
                     sc.points > m.points
                     or (sc.points = m.points and sc.reached_at < m.reached_at)
                     or (sc.points = m.points and sc.reached_at = m.reached_at
                         and v.username collate "C" < u.username collate "C"))
                 ) end as rank
          from ${users} u left join mine m on true
          where u.id = ${viewerId}`);
        if (row) {
          me = {
            rank: row.rank,
            username: row.username,
            points: row.points ?? 0,
            solved: row.solved ?? 0,
            hidden: row.hidden,
          };
        }
      }

      return {
        course: course ?? null,
        page,
        pageSize: LEADERBOARD_PAGE_SIZE,
        total,
        rows: rows.map(({ rank, username, points, solved }) => ({
          rank,
          username,
          points,
          solved,
        })),
        me,
      };
    },

    async createUser(username, passwordHash) {
      // ON CONFLICT DO NOTHING rather than catching the unique violation: a taken name is an
      // expected outcome, not an error.
      const [row] = await db
        .insert(users)
        .values({ username, passwordHash })
        .onConflictDoNothing({ target: users.username })
        .returning({ id: users.id });
      return row?.id ?? null;
    },

    async findUserForLogin(username) {
      const [row] = await db
        .select({
          id: users.id,
          passwordHash: users.passwordHash,
          showOnLeaderboard: users.showOnLeaderboard,
        })
        .from(users)
        .where(eq(users.username, username));
      return row ?? null;
    },

    async createSession(tokenHash, userId, expiresAt) {
      await db.insert(sessions).values({ tokenHash, userId, expiresAt });
    },

    async findSessionUser(tokenHash) {
      const [row] = await db
        .select({
          id: users.id,
          username: users.username,
          showOnLeaderboard: users.showOnLeaderboard,
        })
        .from(sessions)
        .innerJoin(users, eq(users.id, sessions.userId))
        .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, sql`now()`)));
      return row ?? null;
    },

    async deleteSession(tokenHash) {
      await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
    },

    async deleteExpiredSessions(userId) {
      await db
        .delete(sessions)
        .where(and(eq(sessions.userId, userId), lte(sessions.expiresAt, sql`now()`)));
    },

    async setShowOnLeaderboard(userId, show) {
      const [row] = await db
        .update(users)
        .set({ showOnLeaderboard: show })
        .where(eq(users.id, userId))
        .returning({ username: users.username, showOnLeaderboard: users.showOnLeaderboard });
      return row ?? null;
    },

    async claimSubmission(id) {
      // 'running' is accepted too: if a worker died mid-run, the queue hands the job to another.
      const [sub] = await db
        .update(submissions)
        .set({ state: 'running', startedAt: sql`now()` })
        .where(and(eq(submissions.id, id), inArray(submissions.state, ['queued', 'running'])))
        .returning({
          id: submissions.id,
          problemId: submissions.problemId,
          language: submissions.language,
          code: submissions.code,
        });
      if (!sub) return null;
      if (sub.problemId === null) return { ...sub, course: null, support: null, tests: [] };

      const [problem] = await db
        .select({ course: problems.course, support: problems.supportCode })
        .from(problems)
        .where(eq(problems.id, sub.problemId));
      const rows = await db
        .select(testColumns)
        .from(problemTests)
        .where(eq(problemTests.problemId, sub.problemId))
        .orderBy(asc(problemTests.position));
      return {
        ...sub,
        course: problem?.course ?? null,
        support: problem?.support ?? null,
        tests: rows.map(toProblemTest),
      };
    },

    async findStuckSubmissions(olderThanMs, limit = 100) {
      const rows = await db
        .select({ id: submissions.id })
        .from(submissions)
        .where(
          and(
            inArray(submissions.state, ['queued', 'running']),
            lt(submissions.createdAt, sql`now() - make_interval(secs => ${olderThanMs / 1000})`),
          ),
        )
        .orderBy(asc(submissions.createdAt))
        .limit(limit);
      return rows.map((r) => r.id);
    },

    async finishSubmission(submission, result) {
      const passed = submission.problemId === null ? null : isSolved(result);
      // One transaction: the result and the solve land together or not at all. The solve is
      // inserted ON CONFLICT DO NOTHING, so a retried job, a second correct answer, or two
      // finishes racing on separate connections still leave one solve and add points once.
      await db.transaction(async (tx) => {
        const [row] = await tx
          .update(submissions)
          .set({ state: 'done', status: result.status, result, passed, finishedAt: sql`now()` })
          .where(eq(submissions.id, submission.id))
          .returning({ userId: submissions.userId, problemId: submissions.problemId });
        if (passed !== true || !row?.userId || row.problemId === null) return;
        await tx
          .insert(solves)
          .values({ userId: row.userId, problemId: row.problemId, submissionId: submission.id })
          .onConflictDoNothing();
      });
    },
  };
}
