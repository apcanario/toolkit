// planted.spec.ts alone: it has no part in playwright.config.ts, whose jobs are full. a test_planted*.py in ui/ and template/ and verify/tests/looks.spec.ts start it, each with its parts.
import { defineConfig } from '@playwright/test';
import { answer, told } from './touched.mjs';

if (!process.env.TOUCHED_ANSWER) { answer(); console.log(told()); } // what a pull request reaches, asked one time: the workers get it from here
// The parts (`--shard 1/6`) run in other jobs, and each asks for its own list. One that cannot read the base would cut another list than the others, and some faults would be in no part (playwright.config.ts)
if (+(process.argv.join(' ').match(/--shard[ =]\d+\/(\d+)/)?.[1] ?? 0) > 1 && answer().apart) throw new Error(`${answer().why}. This job has parts of the planted faults, and the others may have the base: run it again`);

const exe = process.env.VERIFY_CHROMIUM;
export default defineConfig({
  testDir: 'tests', testMatch: /\/planted\.spec\.ts$/, fullyParallel: true, workers: '100%', forbidOnly: !!process.env.CI, reporter: 'list', outputDir: 'test-results/planted',
  use: exe ? { launchOptions: { executablePath: exe } } : {},
});
