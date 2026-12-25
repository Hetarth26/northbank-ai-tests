// @ts-check
import { defineConfig, devices } from '@playwright/test';

// Locally, pick up the API key from app/.env. In CI the key comes from a secret instead.
try {
  process.loadEnvFile('app/.env');
} catch {
  /* no .env file: rely on the environment */
}

const BASE_URL = 'http://localhost:3000';

export default defineConfig({
  testDir: './tests',
  // The AI tests call a real model with a free-tier rate limit, so run one at a time.
  workers: 1,
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  // Three projects so each layer can be run on its own:
  //   ui  : browser tests with the model mocked (fast, deterministic)
  //   api : HTTP-level checks on /api/chat (validation, contract)
  //   ai  : live model behaviour checks (rule-based, not exact text)
  projects: [
    { name: 'ui', testMatch: /ui\/.*\.spec\.js/, use: { ...devices['Desktop Chrome'] } },
    { name: 'api', testMatch: /api\/.*\.spec\.js/ },
    { name: 'ai', testMatch: /ai\/.*\.spec\.js/, retries: 0, use: { ...devices['Desktop Chrome'] } },
  ],

  // Start the app under test automatically. Reuse it if you already have it running.
  webServer: {
    command: 'node server.js',
    cwd: 'app',
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
    env: { MODEL_GAP_MS: '4500' },
  },
});
