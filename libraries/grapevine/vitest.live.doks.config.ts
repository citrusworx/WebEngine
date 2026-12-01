import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/live/doks.live.test.ts'],
    testTimeout: 45 * 60 * 1000,
    hookTimeout: 45 * 60 * 1000,
    fileParallelism: false,
  },
});
