// The pack's own tests: the fixtures (tests/fixtures.spec.ts) and the report of a whole run (tests/report.spec.ts).
import { defineConfig } from '@playwright/test';

const exe = process.env.VERIFY_CHROMIUM;
export default defineConfig({
  testDir: 'tests', testMatch: /tests\/[^/]+\.spec\.ts$/, fullyParallel: true, workers: '100%', forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: exe ? { launchOptions: { executablePath: exe } } : {},
});
