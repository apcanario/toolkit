// The behaviour tests: the kit (kit.spec.ts), the front check (front-check.spec.ts), the library (lib*.spec.ts) and the switchboard (swap*.spec.ts and board.spec.ts, after gallery/board_build.py --one-file --files).
// UI_WEBKIT=1 runs the library and the switchboard in WebKit too: `npx playwright install webkit` first. The rule pack on the gallery has its own config: gallery.config.ts.
import { defineConfig } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { weights } from './times.mjs';
import { answer, leftOut, told } from './touched.mjs';

// A pull request leaves out the tests of the components that nothing in it reaches; main runs all (ui/touched.mjs). The workers get the same answer from the first process, which says it in the log.
const first = !process.env.TOUCHED_ANSWER, left = leftOut(answer());
if (first) console.log(told());

// The library and the switchboard run in parts (`--shard 1/4`). Playwright cuts them by the number of tests, and the tests of the board are the long ones: one part took 18 minutes and another 6.
// So each part gets as many tests as have the same time, by the last times that `node ui/times.mjs --write` wrote. A wrong time makes a part longer, and leaves out no test: the parts are cut from one list.
const parts = +(process.argv.join(' ').match(/--shard[ =]\d+\/(\d+)/)?.[1] ?? 0);
// Each part is cut by a job of its own. One that cannot read the base would cut another list than the other three, and some tests would be in no part: then it is red, and is run again
if (parts > 1 && answer().apart) throw new Error(`${answer().why}. This job is one of ${parts} parts, and the others may have the base: run it again`);
if (parts > 1 && !process.env.PWTEST_SHARD_WEIGHTS) {
  // in WebKit the board takes four times as long, and the first part has the tests with "CPU 6x" after its own (webkit-nightly.yml): about 150 s, of one worker and not of two
  const webkit = !!process.env.UI_WEBKIT, times = JSON.parse(readFileSync(new URL(webkit ? 'tests/times-webkit.json' : 'tests/times.json', import.meta.url), 'utf8')), files = readdirSync(new URL('tests', import.meta.url)).filter(f => /^(lib|swap|board)[\w-]*\.spec\.ts$/.test(f) && !left.includes(f));
  process.env.PWTEST_SHARD_WEIGHTS = weights(times, files, parts, webkit ? 300 : 0).join(':');
}

const exe = process.env.VERIFY_CHROMIUM;
export default defineConfig({
  globalSetup: './tests/reached.ts', testDir: 'tests', testMatch: /(kit|(front-check|lib|swap|board)[\w-]*)\.spec\.ts$/, testIgnore: left.map(f => `**/${f}`), fullyParallel: true, forbidOnly: !!process.env.CI, reporter: 'list',
  projects: [
    // WebKit on a runner has no graphics card: the board of a hundred parts, that Chromium has in 1 s, takes it 8 to 17 s, and a change of look 1 to 2 s. So a test may wait longer there. No test asks for a time with this: those with a brake have their own limit
    { name: 'chromium', use: exe ? { launchOptions: { executablePath: exe } } : {} },
    ...process.env.UI_WEBKIT ? [{ name: 'webkit', testMatch: /(lib|swap|board)[\w-]*\.spec\.ts$/, timeout: 90_000, expect: { timeout: 15_000 }, use: { browserName: 'webkit' as const } }] : [],
  ],
});
