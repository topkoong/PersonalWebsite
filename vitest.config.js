import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Each has its own settings: server/vitest.config.js and client/vite.config.js.
    projects: ['server', 'client'],
    coverage: {
      provider: 'v8',
      include: ['server/src/**/*.js', 'client/src/**/*.{js,jsx}'],
      // Two only start a program, and one draws on a canvas, which needs a real browser.
      // The browser tests in e2e/ cover them.
      exclude: ['server/src/index.js', 'client/src/main.jsx', 'client/src/components/home/ledBoard.js'],
      reporter: ['text', 'html', 'json-summary'],
      // `npm run test:coverage` fails if coverage drops below these.
      thresholds: { statements: 90, branches: 85, functions: 90, lines: 90 },
    },
  },
});
