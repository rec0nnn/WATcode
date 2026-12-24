import { eq, notInArray, sql } from 'drizzle-orm';
import type { Problem } from '@rp/problems';
import { isOutputTest } from '@rp/shared';
import type { Db } from './client.ts';
import { problems, problemTests, problemTopics } from './schema.ts';

export interface SyncSummary {
  upserted: number;
  removed: string[];
}

/**
 * Make the problems tables match the problem bank on disk: insert new problems, update changed
 * ones (by slug), and remove ones that no longer exist. Runs in one transaction, so the site
 * never sees a half-updated bank. Safe to run on every deploy.
 *
 * Removing a problem keeps its submissions (their problem_id becomes null) but deletes its
 * solves, so the points it gave leave everyone's score.
 */
export async function syncProblems(db: Db, bank: readonly Problem[]): Promise<SyncSummary> {
  return db.transaction(async (tx) => {
    // If two deploys sync at once, let one finish before the other starts.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('racket-practice:sync-problems'))`);

    for (const [position, p] of bank.entries()) {
      const fields = {
        title: p.title,
        course: p.course,
        difficulty: p.difficulty,
        points: p.points,
        language: p.language,
        position,
        descriptionMd: p.descriptionMd,
        starterCode: p.starterCode,
        solutionCode: p.solutionCode,
        supportCode: p.supportCode,
      };
      const [row] = await tx
        .insert(problems)
        .values({ slug: p.slug, ...fields })
        .onConflictDoUpdate({ target: problems.slug, set: { ...fields, updatedAt: sql`now()` } })
        .returning({ id: problems.id });
      if (!row) throw new Error(`upsert of ${p.slug} returned no row`);

      await tx.delete(problemTopics).where(eq(problemTopics.problemId, row.id));
      await tx
        .insert(problemTopics)
        .values(p.topics.map((topic, i) => ({ problemId: row.id, position: i, topic })));

      await tx.delete(problemTests).where(eq(problemTests.problemId, row.id));
      await tx.insert(problemTests).values(
        p.tests.map((t, i) => ({
          problemId: row.id,
          position: i,
          name: t.name,
          kind: t.kind,
          ...(isOutputTest(t)
            ? { call: t.call, expected: t.expected, stdin: t.stdin ?? null }
            : { check: t.check }),
        })),
      );
    }

    const slugs = bank.map((p) => p.slug);
    const removed = await tx
      .delete(problems)
      .where(slugs.length > 0 ? notInArray(problems.slug, slugs) : undefined)
      .returning({ slug: problems.slug });

    return { upserted: bank.length, removed: removed.map((r) => r.slug) };
  });
}
