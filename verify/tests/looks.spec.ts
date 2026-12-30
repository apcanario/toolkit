// Not a test of the rule pack: the share `verify` of the front check of the looks (ui/front-check.mjs, APART), which is esc. It stands here for the time, for the job
// `design` runs this folder and has room (docs/plans/tk-64/README.md). The config starts it after the tests of the pack, so that it takes no time of theirs.
import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('no look of the share "verify" has a fault that is not known', () => {
  test.setTimeout(1_500_000); // the limit of the same run in the other two shares
  const run = spawnSync('node', ['ui/front-check.mjs', '--apart', '--share', 'verify', '--known', 'ui/front-known.json'], { cwd: fileURLToPath(new URL('../..', import.meta.url)), stdio: 'inherit' }); // it writes into the log itself
  expect(run.status, 'the lines above say which part of which look, and why').toBe(0);
});
