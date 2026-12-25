#!/usr/bin/env node
// Planted faults in the keys of the standard parts: each must make a test of ui/tests/lib-parts.spec.ts red.
//   node docs/plans/lib-keys/faults.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: the tests that can see it. */
export const FAULTS = [
  { name: 'the space bar does nothing on a pager', file: 'pager.js', from: '    click(e, root) {', to: "    keydown(e) { if (e.key === ' ' && partOf(e, 'pager')) e.preventDefault(); },\n    keyup(e) { if (e.key === ' ' && partOf(e, 'pager')) e.preventDefault(); },\n    click(e, root) {", test: 'pager: the space bar' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).map(Number);
  let missed = 0;
  for (const [i, { name, test }] of FAULTS.entries()) {
    if (only.length && !only.includes(i + 1)) continue;
    const { status, stdout } = spawnSync('npx', ['playwright', 'test', 'lib-parts', '--project', 'chromium', '--reporter', 'line', '-g', test], { cwd: fileURLToPath(new URL('../../../ui/', import.meta.url)), env: { ...process.env, FAULT: String(i + 1) }, encoding: 'utf8' });
    // a page that does not start is no proof: only an expectation that failed is one
    const found = status !== 0 && /expect\(/.test(stdout);
    if (!found) missed++;
    console.log(`${i + 1} ${found ? 'found' : 'NOT FOUND'}  ${name}`);
  }
  process.exitCode = missed ? 1 : 0;
}
