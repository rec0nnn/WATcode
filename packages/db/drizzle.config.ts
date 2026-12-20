import { defineConfig } from 'drizzle-kit';

// Used only by `npm run generate`, which diffs src/schema.ts against the previous migrations and
// writes the SQL for the change into ./drizzle. No database connection is needed.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema.ts',
  out: './drizzle',
  casing: 'snake_case',
});
