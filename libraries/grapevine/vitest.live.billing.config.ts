import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/live/billing.live.test.ts'],
    testTimeout: 2 * 60 * 1000,
    hookTimeout: 2 * 60 * 1000,
    fileParallelism: false,
  },
});
