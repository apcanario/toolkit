// planted.spec.ts alone: it has no part in playwright.config.ts, whose jobs are full. a test_planted*.py in ui/, gate/ and template/ and verify/tests/looks.spec.ts start it, each with its parts.
import { defineConfig } from '@playwright/test';
import { answer, told } from './touched.mjs';

if (!process.env.TOUCHED_ANSWER) { answer(); console.log(told()); } // what a pull request reaches, asked one time: the workers get it from here

const exe = process.env.VERIFY_CHROMIUM;
export default defineConfig({
  testDir: 'tests', testMatch: /\/planted\.spec\.ts$/, fullyParallel: true, workers: '100%', forbidOnly: !!process.env.CI, reporter: 'list', outputDir: 'test-results/planted',
  use: exe ? { launchOptions: { executablePath: exe } } : {},
});
