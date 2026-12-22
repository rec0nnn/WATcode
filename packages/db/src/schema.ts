/**
 * Database schema. Column names are written in camelCase here and stored in snake_case
 * (`casing: 'snake_case'` in client.ts and drizzle.config.ts).
 *
 * Changing this file? Run `npm run generate -w @rp/db` to write a new SQL migration into
 * packages/db/drizzle, and commit it. Migrations are plain SQL, reviewed like any other code.
 */
import { sql, type SQL } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  type AnyPgColumn,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import {
  DIFFICULTIES,
  LANGUAGE_LEVELS,
  RUN_STATES,
  RUN_STATUSES,
  TOPICS,
  type RunResult,
} from '@rp/shared';

/**
 * A CHECK constraint keeping a text column to a fixed set of values. The TypeScript types already
 * do this for our code; the constraint makes Postgres enforce it for any client.
 * The values are our own constants, never user input, so inlining them is safe.
 */
const oneOf = (column: AnyPgColumn, values: readonly string[]): SQL =>
  sql`${column} in (${sql.raw(values.map((v) => `'${v}'`).join(', '))})`;

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();

/**
 * Accounts. Only a username and a password hash: no email or other personal data.
 */
export const users = pgTable(
  'users',
  {
    id: uuid().primaryKey().defaultRandom(),
    /** Lower case, 3-32 of [a-z0-9_-] (USERNAME_PATTERN); the database enforces it too. */
    username: text().notNull().unique(),
    /** argon2id, in the PHC string format (algorithm, parameters and salt included). */
    passwordHash: text().notNull(),
    createdAt: createdAt(),
  },
  (t) => [check('users_username_check', sql`${t.username} ~ '^[a-z0-9_-]{3,32}$'`)],
);

/**
 * Signed-in sessions. The browser holds a random token in an HttpOnly cookie; only its SHA-256
 * hash is stored, so a leaked copy of this table can't be used to sign in as anyone.
 */
export const sessions = pgTable(
  'sessions',
  {
    tokenHash: text().primaryKey(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
  },
  (t) => [index().on(t.userId)],
);

/** Problems are loaded from the repo's problems/ folder by the migrate service, never edited live. */
export const problems = pgTable(
  'problems',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    slug: text().notNull().unique(),
    title: text().notNull(),
    topic: text({ enum: TOPICS }).notNull(),
    difficulty: text({ enum: DIFFICULTIES }).notNull(),
    language: text({ enum: LANGUAGE_LEVELS }).notNull(),
    /** Display order across the whole bank. */
    position: integer().notNull(),
    descriptionMd: text().notNull(),
    starterCode: text().notNull(),
    /** Reference solution: checked in CI, never sent to the browser. */
    solutionCode: text().notNull(),
    updatedAt: createdAt(),
  },
  (t) => [
    check('problems_topic_check', oneOf(t.topic, TOPICS)),
    check('problems_difficulty_check', oneOf(t.difficulty, DIFFICULTIES)),
    check('problems_language_check', oneOf(t.language, LANGUAGE_LEVELS)),
  ],
);

export const problemTests = pgTable(
  'problem_tests',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    problemId: integer()
      .notNull()
      .references(() => problems.id, { onDelete: 'cascade' }),
    position: integer().notNull(),
    name: text().notNull(),
    kind: text({ enum: ['public', 'hidden'] }).notNull(),
    check: text().notNull(),
  },
  (t) => [
    unique().on(t.problemId, t.position),
    check('problem_tests_kind_check', oneOf(t.kind, ['public', 'hidden'])),
  ],
);

/**
 * Every run, whether of a problem or in the playground. The queue job carries only the id: the
 * worker reads the code and tests from here and writes the result back, so hidden tests never
 * pass through Redis and results outlive the queue.
 */
export const submissions = pgTable(
  'submissions',
  {
    /** Random, not sequential, so one person's run can't be found by guessing the next id. */
    id: uuid().primaryKey().defaultRandom(),
    /** Who ran it. Only they can see it. */
    userId: uuid().references(() => users.id, { onDelete: 'cascade' }),
    /** Null for playground runs, and if the problem is later removed from the bank. */
    problemId: integer().references(() => problems.id, { onDelete: 'set null' }),
    language: text({ enum: LANGUAGE_LEVELS }).notNull(),
    code: text().notNull(),
    state: text({ enum: RUN_STATES }).notNull().default('queued'),
    status: text({ enum: RUN_STATUSES }),
    /** For problem runs: did every problem test pass? Null for playground runs. */
    passed: boolean(),
    /** Already redacted: hidden tests carry only their name and pass/fail. */
    result: jsonb().$type<RunResult>(),
    createdAt: createdAt(),
    startedAt: timestamp({ withTimezone: true }),
    finishedAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    index().on(t.problemId, t.createdAt),
    // A user's history for one problem, newest first.
    index().on(t.userId, t.problemId, t.createdAt),
    check('submissions_language_check', oneOf(t.language, LANGUAGE_LEVELS)),
    check('submissions_state_check', oneOf(t.state, RUN_STATES)),
    check('submissions_status_check', oneOf(t.status, RUN_STATUSES)),
  ],
);
