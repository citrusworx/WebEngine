import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/live/providers.live.test.ts'],
    testTimeout: 20 * 60 * 1000,
    hookTimeout: 20 * 60 * 1000,
    fileParallelism: false,
  },
});
