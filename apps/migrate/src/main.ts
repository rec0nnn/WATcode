/**
 * One-shot job, run before the API and workers start (see docker-compose.yml):
 * 1. apply any pending database migrations,
 * 2. load the problem bank from problems/ and sync it into the database.
 * Exits 0 on success; on any error it exits non-zero and nothing that depends on it starts.
 */
import { pino } from 'pino';
import { z } from 'zod';
import { createDb, runMigrations, syncProblems } from '@rp/db';
import { loadProblems } from '@rp/problems';

const env = z
  .object({
    DATABASE_URL: z.url(),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
  })
  .parse(process.env);

const log = pino({ level: env.LOG_LEVEL, base: { service: 'migrate' } });
const { db, close } = createDb(env.DATABASE_URL, { max: 1 });

try {
  await runMigrations(db);
  log.info('migrations applied');

  // Validate the whole bank before touching the database: a broken problem fails the deploy.
  const bank = await loadProblems();
  const { upserted, removed } = await syncProblems(db, bank);
  log.info({ upserted, removed }, 'problem bank synced');
} catch (err) {
  log.fatal({ err }, 'migrate failed');
  process.exitCode = 1;
} finally {
  await close();
}
