import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/live/images.live.test.ts'],
    testTimeout: 40 * 60 * 1000,
    hookTimeout: 40 * 60 * 1000,
    fileParallelism: false,
  },
});
