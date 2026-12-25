// The planted faults of step EN6: each one is a mistake in engines/storage/storage.js, and the interface test must be red with it, for that reason.
//   node docs/plans/en6/faults.mjs     a copy of engines/ for each fault, all at the same time; exit 1 when one is not found
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ENGINES = fileURLToPath(new URL('../../../engines/', import.meta.url));
const FAULTS = [
  { name: 'nothing is wrong', from: '', to: '', see: null },
  { name: '1. a write ends at the error of a request, before the browser has its reason', from: 'tx.onabort = () =>', to: 'tx.onabort = tx.onerror = () =>', see: /the reason of the browser, also when nobody waits/ },
  { name: '2. an open that was given up keeps its connection', from: 'if (over) req.result.close(); else resolve', to: 'resolve', see: /not ok \d+ - an older tab does not let go/ },
  { name: '3. an open behind the blocked upgrade of another tab hears nothing', from: 'if (idb.databases)', to: 'if (false)', see: /not ok \d+ - an open behind the blocked upgrade/ },
  { name: '3. the first look decides', from: '++waits > 1', to: '++waits > 0', see: /one look does not decide/ },
  { name: '3. an open of the version that is there is given up', from: '(there?.version ?? version) < version', to: 'there', see: /no upgrade must begin/ },
  { name: '3. its own upgrade is taken for a blocked open', from: '(e) => { calm(); upgrade(', to: '(e) => { upgrade(', see: /its own upgrade runs/ },
  { name: '3. an open that has its answer goes on looking', from: 'req.onsuccess = () => { calm(); ', to: 'req.onsuccess = () => { ', see: /nobody asks again/ },
  { name: '3. a browser that does not say its versions', from: '.catch(() => [])', to: '', see: /error: 'no list here'/ },
  { name: '3. a look that ends after the upgrade began still counts', from: 'if (watch && ', to: 'if (', see: /the look counts no more/ },
  { name: '4. run throws what came of the reason', from: 'throw err instanceof DOMException && tx.error ? tx.error : err;', to: 'throw err;', see: /and when fn waits for a later one/ },
  { name: 'db is not the connection itself, so an app cannot let go in onversionchange', from: '    db,\n', to: '    db: Object.create(db),\n', see: /not ok \d+ - a tab that lets go in onversionchange/ },
];

const said = await Promise.all(FAULTS.map(async ({ name, from, to, see }) => {
  const at = mkdtempSync(join(tmpdir(), 'en6-fault-')), file = join(at, 'storage/storage.js');
  try {
    cpSync(join(ENGINES, 'storage'), join(at, 'storage'), { recursive: true });
    cpSync(join(ENGINES, 'each.mjs'), join(at, 'each.mjs'));
    const code = readFileSync(file, 'utf8');
    if (from && code.split(from).length !== 2) return [false, name, 'its place is not in the module one time'];
    writeFileSync(file, code.replace(from, () => to));
    const out = [], run = spawn(process.execPath, ['--test', '--test-reporter=tap', join(at, 'storage/storage.test.mjs')]);
    for (const s of [run.stdout, run.stderr]) s.on('data', d => out.push(d));
    const code_ = await new Promise(done => run.on('close', done)), text = Buffer.concat(out).toString();
    return see ? [code_ !== 0 && see.test(text), name, 'the test did not find it for its reason'] : [code_ === 0, name, 'the test is red with no fault'];
  } finally { rmSync(at, { recursive: true, force: true }); }
}));
for (const [good, name, why] of said) console.log(good ? 'ok   ' : 'WRONG', name, good ? '' : `: ${why}`);
process.exit(said.every(([good]) => good) ? 0 : 1);
