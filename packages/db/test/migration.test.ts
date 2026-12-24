/**
 * Upgrading a database that already has users and submissions. It is built with only the
 * migrations that existed before solves (0000, 0001), filled the way the old code filled it, and
 * then upgraded with the rest. Every solved mark must survive: before solves existed, "solved"
 * meant "has a passing submission", and that is exactly what the backfill must reproduce.
 *
 * Needs TEST_DATABASE_URL, like store.test.ts (and wipes the database the same way).
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { loadProblems } from '@rp/problems';
import { languageFamily } from '@rp/shared';
import { createDb, createStore, MIGRATIONS_DIR, syncProblems } from '../src/index.ts';

const url = process.env.TEST_DATABASE_URL;

/** The migrations already applied on databases made before solves existed. */
const OLD = ['0000_init.sql', '0001_accounts.sql'];

describe.skipIf(!url)('migrating a database with existing data (real Postgres)', () => {
  const { db, close } = createDb(url ?? '', { max: 2 });
  const store = createStore(db);

  const apply = async (file: string) => {
    const text = await readFile(join(MIGRATIONS_DIR, file), 'utf8');
    for (const statement of text.split('--> statement-breakpoint')) {
      if (statement.trim() !== '') await db.execute(sql.raw(statement));
    }
  };

  /** "Solved" as the old code computed it: any passing submission, per user. */
  const oldSolved = async () =>
    db.execute<{ username: string; slugs: string[] }>(sql`
      select u.username, array_agg(distinct p.slug order by p.slug) as slugs
      from submissions s
      join users u on u.id = s.user_id
      join problems p on p.id = s.problem_id
      where s.passed
      group by u.username order by u.username`);

  let before: { username: string; slugs: string[] }[] = [];
  let earliest: { username: string; slug: string; id: string; finished: Date }[] = [];

  beforeAll(async () => {
    if (!new URL(url ?? '').pathname.endsWith('_test')) {
      throw new Error('TEST_DATABASE_URL must name a database ending in _test');
    }
    await db.execute(sql`drop schema if exists public cascade`);
    await db.execute(sql`drop schema if exists drizzle cascade`);
    await db.execute(sql`create schema public`);
    for (const file of OLD) await apply(file);

    // The old bank's shape: one topic column, no course or points, and Racket only (C and C++
    // arrived later, and the old language CHECK refuses them).
    const bank = (await loadProblems()).filter((p) => languageFamily(p.language) === 'racket');
    for (const [i, p] of bank.entries()) {
      await db.execute(sql`
        insert into problems (slug, title, topic, difficulty, language, position,
                              description_md, starter_code, solution_code)
        values (${p.slug}, ${p.title}, 'lists', ${p.difficulty}, ${p.language}, ${i},
                'old', 'old', 'old')`);
    }
    for (const name of ['ann', 'ben', 'cat', 'dan']) {
      await db.execute(sql`insert into users (username, password_hash) values (${name}, 'h')`);
    }

    // Runs, as the old worker wrote them. `at` is minutes after a fixed start.
    const runs: [user: string | null, slug: string | null, passed: boolean | null, at: number][] = [
      ['ann', bank[0]?.slug ?? '', false, 1],
      ['ann', bank[0]?.slug ?? '', true, 5], // the earliest pass: this one counts
      ['ann', bank[0]?.slug ?? '', true, 9],
      ['ann', bank[1]?.slug ?? '', true, 3],
      ['ben', bank[0]?.slug ?? '', true, 2],
      ['ben', bank[2]?.slug ?? '', false, 4], // failed only: not solved
      ['cat', null, null, 6], // playground: never scores
      [null, bank[3]?.slug ?? '', true, 7], // from before accounts: nobody to credit
      // dan has no runs at all
    ];
    for (const [user, slug, passed, at] of runs) {
      await db.execute(sql`
        insert into submissions (user_id, problem_id, language, code, state, status, passed,
                                 created_at, finished_at)
        values ((select id from users where username = ${user}),
                (select id from problems where slug = ${slug}),
                'bsl', '; old', 'done', 'ok', ${passed},
                timestamptz '2026-06-01T00:00:00Z' + make_interval(mins => ${at}) - interval '1 second',
                timestamptz '2026-06-01T00:00:00Z' + make_interval(mins => ${at}))`);
    }
    before = [...(await oldSolved())];
    earliest = [
      ...(await db.execute<{ username: string; slug: string; id: string; finished: Date }>(sql`
        select distinct on (s.user_id, s.problem_id)
               u.username, p.slug, s.id, s.finished_at as finished
        from submissions s join users u on u.id = s.user_id
        join problems p on p.id = s.problem_id
        where s.passed order by s.user_id, s.problem_id, s.finished_at`)),
    ];

    // Upgrade: every migration after the old ones, then the sync the migrate service runs next.
    const all = (await readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith('.sql')).sort();
    for (const file of all.filter((f) => !OLD.includes(f))) await apply(file);
    // Then the new bank, C and C++ problems included, as the next deploy would sync it.
    await syncProblems(db, await loadProblems());
  });

  afterAll(async () => {
    await close();
  });

  it('starts from real data', () => {
    expect(before.map((r) => r.username)).toEqual(['ann', 'ben']);
    expect(earliest).toHaveLength(3);
  });

  it('keeps every solved mark exactly', async () => {
    const users = await db.execute<{ id: string; username: string }>(
      sql`select id, username from users order by username`,
    );
    for (const u of users) {
      const after = (await store.solvedProblemSlugs(u.id)).sort();
      const old = before.find((r) => r.username === u.username)?.slugs ?? [];
      expect(after, u.username).toEqual([...old].sort());
    }
  });

  it('credits the earliest passing submission, at the time it finished', async () => {
    const rows = await db.execute<{ username: string; slug: string; id: string; at: Date }>(sql`
      select u.username, p.slug, sv.submission_id as id, sv.solved_at as at
      from solves sv join users u on u.id = sv.user_id join problems p on p.id = sv.problem_id
      order by u.username, p.slug`);
    const key = (r: { username: string; slug: string }) => `${r.username}/${r.slug}`;
    expect(rows.map(key).sort()).toEqual(earliest.map(key).sort());
    for (const r of rows) {
      const e = earliest.find((x) => key(x) === key(r));
      expect(r.id, key(r)).toBe(e?.id);
      expect(new Date(r.at).getTime(), key(r)).toBe(new Date(e?.finished ?? 0).getTime());
    }
  });

  it('gives existing problems their course, points and topics from the bank', async () => {
    const bank = await loadProblems();
    const list = await store.listProblems();
    expect(list.map((p) => [p.slug, p.course, p.points, p.topics])).toEqual(
      bank.map((p) => [p.slug, p.course, p.points, p.topics]),
    );
  });

  it('keeps accounts, visible by default, and ranks the backfilled solves', async () => {
    const board = await store.leaderboard({ page: 1, viewerId: null });
    expect(board.rows.map((r) => [r.username, r.solved])).toEqual(
      expect.arrayContaining([
        ['ann', 2],
        ['ben', 1],
      ]),
    );
    expect(board.total).toBe(2);
    const count = await db.execute<{ n: number }>(
      sql`select count(*)::int as n from users where show_on_leaderboard`,
    );
    expect(count[0]?.n).toBe(4);
  });
});
