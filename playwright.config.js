import { defineConfig, devices } from '@playwright/test';

const PORT = 5051;
const isCI = Boolean(process.env.CI);

// Browser tests of the built site, with a real server and a database of their own.
export default defineConfig({
  testDir: 'e2e',
  // The tests share one database, so they take turns.
  workers: 1,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'on-first-retry' },
  webServer: {
    command: 'node e2e/startTestSite.js',
    url: `http://localhost:${PORT}/api/session`,
    env: {
      PORT: String(PORT),
      MONGO_URI: 'mongodb://127.0.0.1:27017/personal-website-e2e',
      DEV_LOGIN: 'true',
      GOOGLE_CLIENT_ID: '',
      GOOGLE_CLIENT_SECRET: '',
    },
  },
  projects: [
    { name: 'desktop', testMatch: '*.spec.js', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', testMatch: ['pages.spec.js', 'motion.spec.js'], use: { ...devices['Pixel 7'] } },
    // Not tests. The `docs:` commands in package.json use it to make the pictures and videos in docs/.
    {
      name: 'docs',
      testMatch: 'docs/{screenshots,components,guides}.js',
      timeout: 5 * 60 * 1000, // videos are slow on purpose
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 860 },
        deviceScaleFactor: 1.5,
        contextOptions: { reducedMotion: 'reduce' },
        actionTimeout: 15_000,
        navigationTimeout: 15_000,
      },
    },
  ],
});
