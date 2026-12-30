// Not tests of the rule pack: two shares of the front check (ui/front-check.mjs) that stand here for the time, for the job `design` runs this folder and has room
// (docs/plans/tk-64/README.md): the look esc (APART, share `verify`), and part 4 of 6 of the planted faults (ui/tests/planted.spec.ts). The config starts them
// after the tests of the pack, so that they take no time of theirs; and one after the other, for each takes each processor.
import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test.describe.configure({ mode: 'default' });
const run = (command: string, args: string[], folder: string) => spawnSync(command, args, { cwd: fileURLToPath(new URL(folder, import.meta.url)), stdio: 'inherit' }).status; // it writes into the log itself

test('no look of the share "verify" has a fault that is not known', () => {
  test.setTimeout(1_500_000); // the limit of the same run in the other two shares
  expect(run('node', ['ui/front-check.mjs', '--apart', '--share', 'verify', '--known', 'ui/front-known.json'], '../..'), 'the lines above say which part of which look, and why').toBe(0);
});

test('each planted fault of part 4 of 6 is found', () => {
  test.setTimeout(1_500_000);
  expect(run('npx', ['playwright', 'test', '-c', 'planted.config.ts', '--shard=4/6'], '../../ui'), 'the lines above say which fault was not found').toBe(0);
});
