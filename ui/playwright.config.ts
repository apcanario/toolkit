// The behaviour tests: the kit (kit.spec.ts), the front check (front-check.spec.ts), the library (lib*.spec.ts) and the switchboard (swap*.spec.ts and board.spec.ts, after gallery/board_build.py --one-file --files).
// UI_WEBKIT=1 runs the library and the switchboard in WebKit too: `npx playwright install webkit` first. The rule pack on the gallery has its own config: gallery.config.ts.
import { defineConfig } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { counted, weights } from './times.mjs';
import { answer, leftOut, told } from './touched.mjs';

// A pull request leaves out the tests of the components that nothing in it reaches; main runs all (ui/touched.mjs). The workers get the same answer from the first process, which says it in the log.
const first = !process.env.TOUCHED_ANSWER, left = leftOut(answer());
if (first) console.log(told());
// the name of this run, for all its workers: they share one documentation site (tests/docs-site.ts)
process.env.DOCS_RUN ??= `${Date.now()}-${process.pid}`;

// The library and the switchboard run in parts (`--shard 1/4`). Playwright cuts them by the number of tests, and the tests of the board are the long ones: one part took 18 minutes and another 6.
// So each part gets as many tests as have the same time, by the last times that `node ui/times.mjs --write` wrote. A wrong time makes a part longer, and leaves out no test: the parts are cut from one list.
const parts = +(process.argv.join(' ').match(/--shard[ =]\d+\/(\d+)/)?.[1] ?? 0);
// Each part is cut by a job of its own. One that cannot read the base would cut another list than the other three, and some tests would be in no part: then it is red, and is run again
if (parts > 1 && answer().apart) throw new Error(`${answer().why}. This job is one of ${parts} parts, and the others may have the base: run it again`);
if (parts > 1 && !process.env.PWTEST_SHARD_WEIGHTS) {
  // in WebKit the board takes four times as long, and the first part has the tests with "CPU 6x" after its own (webkit-nightly.yml): about 150 s, of one worker and not of two
  const webkit = !!process.env.UI_WEBKIT, times = JSON.parse(readFileSync(new URL(webkit ? 'tests/times-webkit.json' : 'tests/times.json', import.meta.url), 'utf8')), files = readdirSync(new URL('tests', import.meta.url)).filter(f => /^(lib|swap|board)[\w-]*\.spec\.ts$/.test(f) && !left.includes(f));
  // the tests as they are now, asked of Playwright itself (8 seconds): the same command, with no part, that lists them
  const [node, cli, ...args] = process.argv, list = execFileSync(node, [cli, ...args.filter((a, i) => !/^--shard/.test(a) && args[i - 1] !== '--shard'), '--list'], { encoding: 'utf8', maxBuffer: 1 << 28 }), now = counted(list);
  // Playwright reads whole numbers: with three tests or fewer all four would be 0, and each part would be empty and green
  if (Object.keys(now).length) process.env.PWTEST_SHARD_WEIGHTS = weights(times, files.filter(f => now[f]), parts, webkit ? 300 : 0, now).map(n => Math.round(n * 1000)).join(':');
}

// A test of the board or the library waits for frames and keeps about one processor busy. Playwright takes half of them (2 of 4 on GitHub), and the machine stood nearly half idle: with 3 the same tests take 26 s and not 38, for the same work, and a fourth gains nothing.
// WebKit draws with the processor alone, so there it stays as it was. A time is measured with `--workers 1`, and the front check asks for its own number (ci.yml).
const workers = process.env.UI_WEBKIT ? undefined : '75%';

const exe = process.env.VERIFY_CHROMIUM;
export default defineConfig({
  globalSetup: './tests/reached.ts', testDir: 'tests', testMatch: /(kit|(front-check|lib|swap|board)[\w-]*)\.spec\.ts$/, testIgnore: left.map(f => `**/${f}`), fullyParallel: true, workers, forbidOnly: !!process.env.CI, reporter: 'list',
  projects: [
    { name: 'chromium', use: exe ? { launchOptions: { executablePath: exe } } : {} },
    // WebKit on a runner has no graphics card: the board of a hundred parts, that Chromium has in 1 s, takes it 8 to 17 s, and a change of look 1 to 2 s. So a test may wait longer there. No test asks for a time with this: those with a brake have their own limit
    ...process.env.UI_WEBKIT ? [{ name: 'webkit', testMatch: /(lib|swap|board)[\w-]*\.spec\.ts$/, timeout: 90_000, expect: { timeout: 15_000 }, use: { browserName: 'webkit' as const } }] : [],
  ],
});
