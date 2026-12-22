/**
 * Every query the API and worker make, behind two small interfaces. Routes and the worker
 * depend on the interfaces, so API tests use an in-memory fake, while the real implementation
 * is tested against a real Postgres (test/store.test.ts).
 */
import { and, asc, desc, eq, gt, inArray, lt, lte, sql } from 'drizzle-orm';
import {
  isSolved,
  type AuthUser,
  type LanguageLevel,
  type ProblemDetail,
  type ProblemSummary,
  type ProblemTest,
  type RunResult,
  type RunView,
  type SubmissionDetail,
  type SubmissionSummary,
} from '@rp/shared';
import type { Db } from './client.ts';
import { problems, problemTests, sessions, submissions, users } from './schema.ts';

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** What the HTTP API needs. */
export interface ApiStore {
  listProblems(): Promise<ProblemSummary[]>;
  getProblem(slug: string): Promise<ProblemDetail | null>;
  /** The problem a run is for: its id and the language it must be run in. */
  findProblemForRun(slug: string): Promise<{ id: number; language: LanguageLevel } | null>;
  createSubmission(input: {
    userId: string;
    problemId: number | null;
    language: LanguageLevel;
    code: string;
  }): Promise<string>;
  /**
   * Every read of a submission takes the reader's user id and only matches their own rows, so
   * someone else's run is "not found", exactly like one that doesn't exist.
   */
  getRunView(id: string, userId: string): Promise<RunView | null>;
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
}

/** Accounts and sessions. */
export interface AuthStore {
  /** The new user's id, or null if the username is taken. */
  createUser(username: string, passwordHash: string): Promise<string | null>;
  findUserForLogin(username: string): Promise<{ id: string; passwordHash: string } | null>;
  createSession(tokenHash: string, userId: string, expiresAt: Date): Promise<void>;
  /** The session's user, if the session exists and hasn't expired. */
  findSessionUser(tokenHash: string): Promise<(AuthUser & { id: string }) | null>;
  deleteSession(tokenHash: string): Promise<void>;
  /** Housekeeping on each sign-in, so a user's dead sessions don't pile up. */
  deleteExpiredSessions(userId: string): Promise<void>;
}

/** A submission, ready to run. */
export interface ClaimedSubmission {
  id: string;
  problemId: number | null;
  language: LanguageLevel;
  code: string;
  tests: ProblemTest[];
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
  topic: problems.topic,
  difficulty: problems.difficulty,
  language: problems.language,
};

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
    listProblems: () => db.select(summaryColumns).from(problems).orderBy(asc(problems.position)),

    async getProblem(slug) {
      const [problem] = await db
        .select({
          ...summaryColumns,
          id: problems.id,
          descriptionMd: problems.descriptionMd,
          starterCode: problems.starterCode,
        })
        .from(problems)
        .where(eq(problems.slug, slug));
      if (!problem) return null;
      const { id: problemId, ...detail } = problem;

      const tests = await db
        .select({ name: problemTests.name, kind: problemTests.kind, check: problemTests.check })
        .from(problemTests)
        .where(eq(problemTests.problemId, problemId))
        .orderBy(asc(problemTests.position));

      return {
        ...detail,
        // Public tests double as worked examples; hidden ones are only counted.
        examples: tests
          .filter((t) => t.kind === 'public')
          .map((t) => ({ name: t.name, check: t.check })),
        hiddenTestCount: tests.filter((t) => t.kind === 'hidden').length,
      };
    },

    async findProblemForRun(slug) {
      const [row] = await db
        .select({ id: problems.id, language: problems.language })
        .from(problems)
        .where(eq(problems.slug, slug));
      return row ?? null;
    },

    async createSubmission(input) {
      const [row] = await db.insert(submissions).values(input).returning({ id: submissions.id });
      if (!row) throw new Error('insert returned no row');
      return row.id;
    },

    async getRunView(id, userId) {
      if (!UUID_PATTERN.test(id)) return null;
      const [row] = await db
        .select({ id: submissions.id, state: submissions.state, result: submissions.result })
        .from(submissions)
        .where(and(eq(submissions.id, id), eq(submissions.userId, userId)));
      if (!row) return null;
      return row.result
        ? { id: row.id, state: row.state, result: row.result }
        : { id: row.id, state: row.state };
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
        .selectDistinct({ slug: problems.slug })
        .from(submissions)
        .innerJoin(problems, eq(problems.id, submissions.problemId))
        .where(and(eq(submissions.userId, userId), eq(submissions.passed, true)));
      return rows.map((r) => r.slug);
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
        .select({ id: users.id, passwordHash: users.passwordHash })
        .from(users)
        .where(eq(users.username, username));
      return row ?? null;
    },

    async createSession(tokenHash, userId, expiresAt) {
      await db.insert(sessions).values({ tokenHash, userId, expiresAt });
    },

    async findSessionUser(tokenHash) {
      const [row] = await db
        .select({ id: users.id, username: users.username })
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

      const tests =
        sub.problemId === null
          ? []
          : await db
              .select({
                name: problemTests.name,
                kind: problemTests.kind,
                check: problemTests.check,
              })
              .from(problemTests)
              .where(eq(problemTests.problemId, sub.problemId))
              .orderBy(asc(problemTests.position));
      return { ...sub, tests };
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
      await db
        .update(submissions)
        .set({
          state: 'done',
          status: result.status,
          result,
          passed: submission.problemId === null ? null : isSolved(result),
          finishedAt: sql`now()`,
        })
        .where(eq(submissions.id, submission.id));
    },
  };
}
