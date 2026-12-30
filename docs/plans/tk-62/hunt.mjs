// Opens the note and the sheet of the board again and again, till a page stands still, and says what stands-still.ts says of it.
// After a hang it writes down one second of all that the compositor says of itself, packed in lines of the log that begin with DUMP; dump.py reads them.
// python3 ui/gallery/board_build.py --files; node docs/plans/tk-62/hunt.mjs <fast|test> <look,look> <seconds> [browser, or -] [flags of the browser]
// a look can lose a part: rlx-scrim (a flat scrim, no dots), rlx-cut (no clip-path on the sheet), rlx-font (letters of the machine). small: a page with the sheet of rlx and its scrim alone
// fast: the presses from a script, as fast as frames come. test: as swap-layout.spec.ts does it, with axe, and a new page for each open: a page hangs in its first one.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs'; import { gzipSync } from 'node:zlib'; import { extname } from 'node:path'; import { createRequire } from 'node:module';
import { arm, begin, finish, standsStill } from '../../../ui/tests/stands-still.ts';
const [how = 'fast', looks = 'rlx', seconds = '50', exe = '-', ...args] = process.argv.slice(2), end = Date.now() + seconds * 1000, LOOKS = looks.split(','), OUT = new URL('../../../ui/gallery/out', import.meta.url).pathname, rest = ms => new Promise(r => setTimeout(r, ms));
const LESS = { scrim: '.sheet::backdrop { background: #0007 !important; }', cut: '.sheet { clip-path: none !important; }', font: '* { font-family: sans-serif !important; }' };
const SMALL = () => { const css = readFileSync(new URL('../../../ui/fronts/rlx/components.css', import.meta.url), 'utf8').split('\n').filter(l => /^(\.sheet|\s+clip-path: polygon\(0 9px|@media \(min-width: 720px\) \{ \.sheet|@media \(prefers-reduced-motion)/.test(l)).join('\n'), names = readFileSync(new URL('../../../ui/fronts/rlx/design/tokens.css', import.meta.url), 'utf8'); return `<!doctype html><meta charset="utf-8"><title>small</title><style>${names + css}</style><div id="grid"></div><p id="group-inputs">A page</p><script>const g = document.getElementById('grid').attachShadow({ mode: 'open' }); g.innerHTML = '<style>' + document.querySelector('style').textContent + '</style><button data-toasts>note</button><button data-opens="sheet">sheet</button><dialog class="sheet"><h2>A sheet</h2><button>Close</button><p>Some words</p></dialog>'; g.querySelector('[data-opens]').onclick = () => g.querySelector('dialog').showModal();<\/script>`.replace('<\\/', '</'); };
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' }, axe = createRequire(import.meta.url).resolve('axe-core');
const server = createServer((q, r) => { if (q.url.startsWith('/small')) return r.writeHead(200, { 'content-type': 'text/html' }).end(SMALL()); const f = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'); try { const b = readFileSync(OUT + f); r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }).end(b); } catch { r.writeHead(404).end(); } });
await new Promise(d => server.listen(0, '127.0.0.1', d));
const at = `http://127.0.0.1:${server.address().port}/`, opens = {}, hangs = {};
let browser = await chromium.launch({ args, ...exe === '-' ? {} : { executablePath: exe } });
console.log(how, looks, args.join(' '), 'Chromium', browser.version());
for (let load = 0; Date.now() < end; load++) {
  const look = LOOKS[load % LOOKS.length]; let seen = Date.now(), n = 0;
  await begin(browser);
  const page = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }).then(c => c.newPage());
  await arm(page);
  const tick = () => { n++; seen = Date.now(); }, work = (async () => {
    const [name, less] = look.split('-'); await page.goto(name === 'small' ? `${at}small` : `${at}site/?theme=${name}${load % 2 ? '&mode=dark' : ''}`); await rest(700);
    await page.evaluate(css => { const g = document.getElementById('grid').shadowRoot; if (css) { const s = new CSSStyleSheet(); s.replaceSync(css); g.adoptedStyleSheets = [...g.adoptedStyleSheets, s]; } }, LESS[less]); seen = Date.now();
    if (how === 'fast') { await page.exposeFunction('tick', tick); await page.evaluate(async () => {
      const g = document.getElementById('grid').shadowRoot, frame = () => new Promise(r => requestAnimationFrame(r)), until = performance.now() + 15000;
      for (let i = 1; performance.now() < until; i++) { g.querySelector('[data-toasts]').click(); if (i % 3) await frame(); g.querySelector('[data-opens="sheet"]').click(); for (let k = 0; k < 1 + i % 4; k++) await frame(); if (i % 5 === 0) { document.getElementById('group-inputs').scrollIntoView({ behavior: 'instant' }); await frame(); }
        g.querySelector('dialog[open]')?.close(); if (i % 2) g.querySelector('[data-el="note"]:popover-open')?.hidePopover(); if (i % 7 === 0) scrollTo(0, 0); if (i % 6 === 0) await frame(); window.tick(); }
    }); } else { await page.addScriptTag({ path: axe }); for (let i = 0; i < 1; i++) {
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
  await finish(browser);
  await begin(browser, ['*', 'disabled-by-default-cc.debug.scheduler', 'disabled-by-default-cc.debug']);
  await rest(1000);
  const dump = gzipSync(await finish(browser, true)).toString('base64'), name = `${look}-${process.pid}-${load}`;
  for (let i = 0; i < dump.length; i += 30000) console.log(`DUMP ${name} ${dump.slice(i, i + 30000)}`);
  // a lost wake-up: whatever gives the compositor new work wakes the page too
  const hand = await page.context().newCDPSession(page), awake = () => Promise.race([page.evaluate(() => 'awake'), rest(3000).then(() => 'still')]);
  for (const [what, method, params] of [['nothing'], ['a turn of the wheel', 'Input.dispatchMouseEvent', { type: 'mouseWheel', x: 60, y: 400, deltaX: 0, deltaY: 200 }], ['a pinch', 'Input.synthesizePinchGesture', { x: 600, y: 400, scaleFactor: 2 }]]) { if (method) void hand.send(method, params).catch(() => {}); const said = await awake(); console.log(`WAKE after ${what}: ${said}`); if (said === 'awake') break; }
  await Promise.race([browser.close(), rest(3000)]);
  browser = await chromium.launch({ args, ...exe === '-' ? {} : { executablePath: exe } });
}
console.log('END', how, args.join(' '), 'opens', JSON.stringify(opens), 'hangs', JSON.stringify(hangs));
process.exit();
