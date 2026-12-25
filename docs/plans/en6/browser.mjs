// Step EN6 in a real Chromium: what a fake of IndexedDB cannot prove. Three tabs, what is only slow, and the reason of the browser.
//   node docs/plans/en6/browser.mjs [another storage.js]     exit 1 when something is not as it should be. About 12 seconds: one tab must hear nothing for 4 seconds
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const code = readFileSync(process.argv[2] ?? fileURLToPath(new URL('../../../engines/storage/storage.js', import.meta.url)));
const server = createServer((ask, answer) => { const js = ask.url === '/storage.js'; answer.setHeader('content-type', js ? 'text/javascript' : 'text/html'); answer.end(js ? code : '<!doctype html><title>storage</title>'); });
await new Promise(go => server.listen(0, '127.0.0.1', go));
const url = `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM }), bad = [];
const is = (what, got, want) => { const good = want.test(got); if (!good) bad.push(what); console.log(good ? 'ok   ' : 'WRONG', `${what}: ${got}`); };

/** Each scene has databases of its own. tab() opens a page; open() gives what the promise says, or `waits` after 9 seconds. */
async function scene(play) {
  const context = await browser.newContext();
  const tab = async () => { const page = await context.newPage(); await page.goto(url); await page.evaluate(async () => { window.E = await import('/storage.js'); }); return page; };
  const open = (page, version, slow = 0) => page.evaluate(([version, slow]) => Promise.race([
    E.openDb('mine', version, (db, from, tx) => {
      if (from < 1) db.createObjectStore('rows', { keyPath: 'id' }).put({ id: 'a' });
      const rows = tx.objectStore('rows'), till = performance.now() + slow, on = () => { if (performance.now() < till) rows.get('a').onsuccess = on; };
      on();
    }).then(s => { window.s = s; return `open, version ${s.db.version}`; }, e => `${e.name}: ${e.message}`),
    new Promise(go => { setTimeout(go, 9000, 'waits'); }),
  ]), [version, slow]);
  const run = (page, fn) => page.evaluate(async body => { try { await window.s.run('rows', 'readwrite', new Function('tx', `return (${body})(tx.objectStore('rows'))`)); return 'written'; } catch (e) { return e.name; } }, String(fn));
  await play({ tab, open, run });
  await context.close();
}

await Promise.all([
  scene(async ({ tab, open }) => {
    const [one, two, three] = [await tab(), await tab(), await tab()];
    await open(one, 1);
    is('an older tab is open', await open(two, 2), /blocked/);
    is('a third tab behind it', await open(three, 2), /blocked/);
    await one.evaluate(() => window.s.close());
    is('the old tab is closed, and nobody holds the database', await open(one, 3), /version 3/);
  }),
  scene(async ({ tab, open }) => {
    const [one, two] = [await tab(), await tab()];
    await open(one, 1);
    await one.evaluate(() => { window.s.db.onversionchange = e => { if (e.newVersion !== null) window.s.close(); }; });
    is('the old tab lets go in onversionchange', await open(two, 2), /version 2/);
  }),
  scene(async ({ tab, open }) => {
    const [one, two] = [await tab(), await tab()];
    await open(one, 1); await one.evaluate(() => window.s.close());
    const slow = open(one, 2, 7000);
    await two.waitForFunction(async () => { const ask = indexedDB.open('mine'); return new Promise(go => { ask.onsuccess = () => { ask.result.close(); go(false); }; setTimeout(go, 300, true); }); }); // the upgrade runs: a second open waits
    is('a tab behind an upgrade that is only slow (named in the guide)', await open(two, 2), /blocked/);
    is('the slow upgrade itself', await slow, /version 2/);
  }),
  scene(async ({ tab, open }) => {
    const [one, two] = [await tab(), await tab()];
    await open(one, 1);
    await one.evaluate(() => {
      window.s.db.onversionchange = () => window.s.close();
      window.s.run('rows', 'readwrite', tx => { const rows = tx.objectStore('rows'), till = performance.now() + 6000, on = () => { if (performance.now() < till) rows.get('a').onsuccess = on; }; on(); });
    });
    is('the old tab lets go, but only after a write of 6 seconds (named in the guide)', await open(two, 2), /blocked/);
  }),
  scene(async ({ tab, open }) => {
    const [one, two, three] = [await tab(), await tab(), await tab()];
    await open(one, 1); await open(two, 2);
    is('old code opens the stored version behind a blocked upgrade (named in the guide)', await open(three, 1), /^waits$/);
  }),
  scene(async ({ tab, open, run }) => {
    const one = await tab();
    await open(one, 1);
    is('a request fails and nobody waits for it', await run(one, rows => { rows.add({ id: 'a' }); }), /^ConstraintError$/);
    is('a request fails and fn waits for a later one', await run(one, rows => { rows.add({ id: 'a' }); return new Promise((ok, no) => { const q = rows.get('a'); q.onsuccess = ok; q.onerror = () => no(q.error); }); }), /^ConstraintError$/);
    is('the app stops the error of a request with preventDefault: the rest is written', await run(one, rows => { rows.put({ id: 'b' }); rows.add({ id: 'a' }).onerror = e => e.preventDefault(); }), /^written$/);
    is('and it is there', await one.evaluate(async () => `${(await window.s.exportAll()).stores.rows.map(r => r[0])}`), /^a,b$/);
  }),
]);
await browser.close(); server.close();
process.exit(bad.length ? 1 : 0);
