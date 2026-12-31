import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'server',
    include: ['test/**/*.test.js'],
    // The files share one test database, so they take turns.
    fileParallelism: false,
  },
});
