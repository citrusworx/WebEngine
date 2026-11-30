import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/live/smoke.live.test.ts'],
    // A full create/apply-twice/destroy cycle is intentionally slower than unit tests.
    testTimeout: 20 * 60 * 1000,
    hookTimeout: 20 * 60 * 1000,
    fileParallelism: false,
  },
});
