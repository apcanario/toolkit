// Not tests of the rule pack: three checks of ui/ that stand here for the time, for the job `design` runs this folder and has room
// (docs/plans/tk-64/README.md): the look esc (ui/front-check.mjs, APART, share `verify`), part 4 of 6 of the planted faults (ui/tests/planted.spec.ts), and forced colours
// with text at 200 % (verify/forced.test.mjs). The config starts them
// after the tests of the pack, so that they take no time of theirs; and one after the other, for each takes each processor.
import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test.describe.configure({ mode: 'default' });
const run = (command: string, args: string[], folder: string) => spawnSync(command, args, { cwd: fileURLToPath(new URL(folder, import.meta.url)), stdio: 'inherit', timeout: 1_500_000 }).status; // it writes into the log itself

test('no look of the share "verify" has a fault that is not known', () => {
  test.setTimeout(1_500_000); // so long may a test take; a child that hangs is stopped by the timeout of spawnSync, for the test cannot stop it
  expect(run('node', ['ui/front-check.mjs', '--apart', '--share', 'verify', '--known', 'ui/front-known.json'], '../..'), 'the lines above say which part of which look, and why').toBe(0);
});

test('each planted fault of part 4 of 6 is found', () => {
  test.setTimeout(1_500_000);
  expect(run('npx', ['playwright', 'test', '-c', 'planted.config.ts', '--shard=4/6'], '../../ui'), 'the lines above say which fault was not found').toBe(0);
});

test('each component in each theme keeps its states with forced colours and its words at 200 %', () => {
  test.setTimeout(1_500_000);
  expect(run('node', ['--test', 'verify/forced.test.mjs'], '../..'), 'the lines above say what is not seen or is cut').toBe(0);
});
