import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Integration tests start real containers; give them room, and run files one at a time
    // so timing-sensitive limit tests don't compete for CPU.
    testTimeout: 60_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
});
