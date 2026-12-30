// Opens the note and the sheet of the board again and again, till a page stands still, and says what stands-still.ts says of it.
// python3 ui/gallery/board_build.py --files; node docs/plans/tk-62/hunt.mjs <fast|test> <look,look> <seconds> [browser]
// fast: the presses from a script, as fast as frames come. test: as swap-layout.spec.ts does it, with axe, and a new page for each four opens.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs'; import { extname } from 'node:path'; import { createRequire } from 'node:module';
import { arm, begin, standsStill } from '../../../ui/tests/stands-still.ts';
const [how = 'fast', looks = 'rlx', seconds = '50', exe] = process.argv.slice(2), end = Date.now() + seconds * 1000, LOOKS = looks.split(','), OUT = new URL('../../../ui/gallery/out', import.meta.url).pathname, rest = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }, axe = createRequire(import.meta.url).resolve('axe-core');
const server = createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'); try { const b = readFileSync(OUT + f); r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }).end(b); } catch { r.writeHead(404).end(); } });
await new Promise(d => server.listen(0, '127.0.0.1', d));
const at = `http://127.0.0.1:${server.address().port}/`, opens = {}, hangs = {};
let browser = await chromium.launch(exe ? { executablePath: exe } : {});
console.log(how, looks, 'Chromium', browser.version());
for (let load = 0; Date.now() < end; load++) {
  const look = LOOKS[load % LOOKS.length]; let seen = Date.now(), n = 0;
  await begin(browser);
  const page = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }).then(c => c.newPage());
  await arm(page);
  const tick = () => { n++; seen = Date.now(); }, work = (async () => {
    await page.goto(`${at}site/?theme=${look}${load % 2 ? '&mode=dark' : ''}`); await rest(700); seen = Date.now();
    if (how === 'fast') { await page.exposeFunction('tick', tick); await page.evaluate(async () => {
      const g = document.getElementById('grid').shadowRoot, frame = () => new Promise(r => requestAnimationFrame(r)), until = performance.now() + 15000;
      for (let i = 1; performance.now() < until; i++) { g.querySelector('[data-toasts]').click(); if (i % 3) await frame(); g.querySelector('[data-opens="sheet"]').click(); for (let k = 0; k < 1 + i % 4; k++) await frame(); if (i % 5 === 0) { document.getElementById('group-inputs').scrollIntoView({ behavior: 'instant' }); await frame(); }
        g.querySelector('dialog[open]')?.close(); if (i % 2) g.querySelector('[data-el="note"]:popover-open')?.hidePopover(); if (i % 7 === 0) scrollTo(0, 0); if (i % 6 === 0) await frame(); window.tick(); }
    }); } else { await page.addScriptTag({ path: axe }); for (let i = 0; i < 4; i++) {
      await page.locator('#group-music').evaluate(e => e.scrollIntoView()); await rest(150); await page.evaluate(() => scrollTo(0, 0)); if (!i) await page.evaluate(() => axe.run(document, { runOnly: ['wcag2aa'] }));
      await page.getByRole('textbox', { name: 'Day', exact: true }).fill('99'); await page.locator('[data-toasts]').click(); await page.locator('[data-opens="sheet"]').click();
      await page.locator('dialog[open]').evaluate(e => getComputedStyle(e).opacity); await rest(200); await page.locator('#group-inputs').evaluate(e => e.scrollIntoView({ behavior: 'instant' }));
      await page.evaluate(() => axe.run(document.getElementById('bar'), { runOnly: ['wcag2aa'] })); await page.locator('dialog[open]').evaluate(e => e.close()); tick();
    } }
  })().catch(e => page.isClosed() || console.log('stopped:', String(e).split('\n')[0]));
  let over = false; void work.then(() => { over = true; });
  while (!over && Date.now() - seen < 20_000) await rest(250);
  opens[look] = (opens[look] ?? 0) + n;
  if (over) { await page.context().close(); continue; }
  hangs[look] = (hangs[look] ?? 0) + 1;
  console.log(`HANG in ${look} after ${n} opens of this page`);
  await standsStill(page, line => console.log(line));
  await Promise.race([browser.close(), rest(3000)]);
  browser = await chromium.launch(exe ? { executablePath: exe } : {});
}
console.log('END', how, 'opens', JSON.stringify(opens), 'hangs', JSON.stringify(hangs));
process.exit();
