import { fileURLToPath } from 'node:url';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import * as schema from './schema.ts';

export const MIGRATIONS_DIR = fileURLToPath(new URL('../drizzle', import.meta.url));

export interface DbOptions {
  /** Pool size. */
  max?: number;
}

export function createDb(url: string, { max = 10 }: DbOptions = {}) {
  const client = postgres(url, {
    max,
    // Postgres NOTICE messages (e.g. "relation already exists, skipping") are not errors.
    onnotice: () => undefined,
  });
  const db = drizzle({ client, schema, casing: 'snake_case' });
  return { db, close: () => client.end({ timeout: 5 }) };
}

export type Db = ReturnType<typeof createDb>['db'];

/** Apply any migrations in packages/db/drizzle that haven't run yet. */
export async function runMigrations(db: Db): Promise<void> {
  await migrate(db, { migrationsFolder: MIGRATIONS_DIR });
}
