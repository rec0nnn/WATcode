import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    testTimeout: 30_000,
    hookTimeout: 60_000,
    // Test files share one database, so they must not run at the same time.
    fileParallelism: false,
  },
});
