import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Live smoke tests require a real DigitalOcean account and are opt-in via test:live.
    exclude: [...configDefaults.exclude, '**/*.live.test.ts'],
  },
});
