// FOR A SEARCH ALONE, goes away before the merge: the four jobs of the board open the note and the sheet for 17 minutes
import { spawn } from 'node:child_process';
import { test } from '@playwright/test';
test.describe.configure({ timeout: 1_300_000 });
for (const [how, looks] of [['test', 'rlx'], ['fast', 'rlx'], ['test', 'minimal,wado,eightbit,rcl'], ['fast', 'minimal,wado,eightbit,rcl']]) test(`hunt ${how} ${looks}`, async () => {
  await Promise.all([1, 2, 3, 4].map(n => new Promise<void>(done => { const k = spawn('node', ['../docs/plans/tk-62/hunt.mjs', how, looks, '1020']); for (const s of [k.stdout, k.stderr]) s.on('data', d => console.log(String(d).trimEnd().replace(/^/gm, `[${n}] `))); k.on('exit', () => done()); })));
});
