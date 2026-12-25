// The pictures of docs/plans/i6/: the page with a step that plays and two switches that wait, and looks beside their models. It wants groovebox running, built with `npx vite build`:
//   node docs/plans/i6/shots.mjs <groovebox>      an address, for example http://localhost:8201/
// and ui/gallery/out/switchboard.html (ui/gallery/board_build.py --one-file) for the parts of the other looks.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), here = p => fileURLToPath(new URL(p, import.meta.url)), GRV = process.argv[2];
const PAGE = 'file://' + here('steps.html'), BOARD = 'file://' + here('../../../ui/gallery/out/switchboard.html'), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const open = async (url, width = 360, height = 900, more = {}) => { const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, serviceWorkers: 'block', colorScheme: 'light', ...more })).newPage(); page.setDefaultTimeout(8000); await page.goto(url); await page.waitForTimeout(900); return page; };
const png = b => 'data:image/png;base64,' + b.toString('base64');
/** The third beat plays; Drums is on, Bass waits for on, Keys waits for off. The page itself is told, so all looks follow. */
const played = async (width, mode) => {
  const page = await (await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2, colorScheme: mode })).newPage();
  await page.addInitScript(() => { window.IntersectionObserver = class { observe() {} disconnect() {} }; });
  await page.goto(PAGE); await page.waitForTimeout(700);
  await page.evaluate(() => { for (const h of document.querySelectorAll('.host[data-kind="beat"]')) { const at = h.shadowRoot; for (const row of at.querySelectorAll('[data-el="row"]')) row.querySelectorAll('[data-el="step"]')[4].setAttribute('data-now', ''); const [, bass, keys] = at.querySelectorAll('[data-el="channel"]'); bass.dataset.waiting = 'on'; keys.dataset.waiting = 'off'; keys.querySelector('button').setAttribute('aria-checked', 'true'); for (const i of [bass, keys]) i.querySelector('[data-el="state"]').textContent = 'Next bar'; } });
  await page.waitForTimeout(400);
  return page;
};
const cell = async (page, look, kind = 'beat') => png(await page.locator(`.host[data-look="${look}"][data-kind="${kind}"]`).screenshot());
const sheet = async (file, cells, columns, quality = 74) => { const page = await (await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 })).newPage(); await page.setContent(`<style>body{margin:0;display:inline-grid;grid-template-columns:repeat(${columns},auto);gap:14px;padding:14px;background:#fff;font:14px system-ui;color:#171717}figure{margin:0}img{display:block;margin-top:5px}</style>${cells.map(([text, src, width]) => `<figure>${text}<img src="${src}" style="width:${width}px"></figure>`).join('')}`); await page.waitForTimeout(300); await page.locator('body').screenshot({ path: here(file), type: 'jpeg', quality }); await page.context().close(); };
const parts = async (look, mode = 'light') => { const page = await open(`${BOARD}?theme=${look}&mode=${mode}`, 390, 1400), shot = png(await page.screenshot({ clip: { x: 0, y: 40, width: 390, height: 620 } })); await page.context().close(); return shot; };
const LOOKS = ['esc', 'ram', 'wado', 'rdr', 'academy', 'rstr', 'rlx', 'grv', 'portfolio', 'rcl', 'minimal', 'fantasy', 'scifi', 'eightbit', 'tube'];

const jobs = {
  async light() { const page = await played(360, 'light'); await sheet('phone-day.jpg', await Promise.all(LOOKS.map(async l => [l, await cell(page, l), 250])), 7, 66); },
  async dark() { const page = await played(360, 'dark'); await sheet('phone-night.jpg', await Promise.all(LOOKS.map(async l => [l, await cell(page, l), 250])), 7, 66); },
  async wide() { const page = await played(1440, 'light'); await sheet('wide-and-week.jpg', [...await Promise.all(['grv', 'fantasy', 'rcl'].map(async l => [l, await cell(page, l), 448])), ...await Promise.all(['ram', 'portfolio', 'minimal'].map(async l => [`${l}, a week plan`, await cell(page, l, 'week'), 448]))], 3); },
  async grv() {
    const page = await open(GRV, 390, 844), cut = async (l, by = 8) => { const b = await l.boundingBox(); return [png(await page.screenshot({ clip: { x: Math.max(0, b.x - by), y: Math.max(0, b.y - by), width: b.width + 2 * by, height: b.height + 2 * by } })), b.width + 2 * by]; };
    await page.locator('button').filter({ hasText: /^advanced$/i }).first().click(); await page.waitForTimeout(400);
    await page.locator('nav button, .tabs button, [role=tab]').filter({ hasText: /drums/i }).last().click(); await page.waitForTimeout(400);
    const tog = await cut(page.locator('.tog').first());
    await page.locator('button').filter({ hasText: /^\s*steps\s*$/i }).first().click(); await page.waitForTimeout(400);
    await sheet('grv-beside-app.jpg', [['the app: its steps', ...await cut(page.locator('.drumseq'))], ['the app: its switch', ...tog], ['groovebox', await cell(await played(360, 'light'), 'grv'), 328]], 3);
  },
  async parts() {
    const page = await played(360, 'light'), cells = [];
    for (const l of ['ram', 'rdr', 'academy']) cells.push([`the parts of ${l}`, await parts(l), 300], [l, await cell(page, l), 300]);
    await sheet('apps-beside-parts.jpg', cells, 6, 68);
  },
  async more() {
    const page = await played(360, 'light'), cells = [];
    for (const l of ['rlx', 'scifi', 'eightbit']) cells.push([`the parts of ${l}`, await parts(l), 300], [l, await cell(page, l), 300]);
    await sheet('more-beside-parts.jpg', cells, 6, 68);
  },
};
const only = process.env.ONLY?.split(',') ?? Object.keys(jobs);
for (const [i, r] of (await Promise.allSettled(only.map(n => jobs[n]()))).entries()) if (r.status === 'rejected') { console.log(only[i], String(r.reason).slice(0, 400)); process.exitCode = 1; }
await browser.close();
