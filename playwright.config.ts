import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  // Only run Playwright specs. tests/e2e/access-gating.test.ts is a *Jest*
  // suite (supertest against src/app) and is picked up by jest.config's
  // testMatch — without this restriction Playwright would also try to run it
  // and fail on missing Playwright APIs.
  testMatch: '**/*.spec.ts',
  timeout: 30_000,
  use: {
    trace: 'on-first-retry',
  },
});
