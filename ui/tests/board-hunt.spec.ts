// FOR A SEARCH ALONE, goes away before the merge: the four jobs of the board open the note and the sheet for 17 minutes
import { spawn } from 'node:child_process';
import { test } from '@playwright/test';
test.describe.configure({ timeout: 1_300_000 });
for (const n of [1, 2, 3, 4]) test(`hunt ${n}`, async () => {
  await Promise.all([[], ['--js-flags=--single-threaded-gc'], ['--num-raster-threads=1'], ['--js-flags=--no-maglev']].map((flags, n) => new Promise<void>(done => { const k = spawn('node', ['../docs/plans/tk-62/hunt.mjs', 'test', 'rlx', '1020', '-', ...flags]); for (const s of [k.stdout, k.stderr]) { let part = ''; s.on('data', d => { const lines = (part + d).split('\n'); part = lines.pop()!; for (const l of lines) console.log(`[${n}] ${l}`); }); } k.on('exit', () => done()); })));
});
