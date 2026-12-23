// The pictures of docs/plans/i2/: each look beside its model, the two repairs, the page and the board. It wants the apps as they are on main, running:
//   node docs/plans/i2/shots.mjs <ram> <rdr> <wado-ryu> <learning> <portfolio>      five addresses, each the root of the site; wado-ryu asks cdnjs for React: LIBS=<folder with the four files> gives them from there
// and ui/gallery/out/switchboard.html (ui/gallery/board_build.py --one-file) for the looks that have no page of their own. ONLY=ram,rdr makes only these.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), here = p => fileURLToPath(new URL(p, import.meta.url)), [RAM, RDR, WADO, LEARNING, PORTFOLIO] = process.argv.slice(2);
const PAGE = 'file://' + here('handpans.html'), BOARD = 'file://' + here('../../../ui/gallery/out/switchboard.html'), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const open = async (url, width = 390, height = 844, more = {}) => {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1.5, serviceWorkers: 'block', colorScheme: 'light', ...more })).newPage();
  if (process.env.LIBS) await page.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'text/javascript', body: readFileSync(`${process.env.LIBS}/${new URL(r.request().url()).pathname.split('/').pop()}`) }));
  await page.goto(url); await page.waitForTimeout(1500); return page;
};
const cut = async (page, clip) => 'data:image/png;base64,' + (await page.screenshot(clip ? { clip } : {})).toString('base64');
/** The handpan of a look, at rest or some time after hits on `which`. */
async function pan(name, mode, which, ms, width = 380, height = 440, url = PAGE) {
  const page = await open(url, 480, 900);
  if (mode === 'dark') await page.locator('#dark').click();
  await page.addStyleTag({ content: `header{position:static!important}.host{height:${height}px!important;width:${width}px;border-radius:0!important}` });
  const host = page.locator(`[data-look="${name}"]`); await host.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  if (which) await page.evaluate(async ([name, which, ms]) => {
    const root = document.querySelector(`[data-look="${name}"]`).shadowRoot, fields = [...root.querySelectorAll('[data-el="field"]')], from = performance.now();
    for (const i of which) { const r = fields[i].getBoundingClientRect(), o = { bubbles: true, composed: true, clientX: r.x + r.width * 0.6, clientY: r.y + r.height * 0.6, pointerId: 40 + i, button: 0, buttons: 1 }; fields[i].dispatchEvent(new PointerEvent('pointerdown', o)); fields[i].dispatchEvent(new PointerEvent('pointerup', o)); }
    for (const a of root.getAnimations()) { a.pause(); a.currentTime = ms; }
    while (performance.now() - from < ms) await new Promise(requestAnimationFrame);
    window.requestAnimationFrame = () => 0; // the canvas has its last frame
  }, [name, which, ms]);
  const shot = 'data:image/png;base64,' + (await host.screenshot({ animations: 'allow' })).toString('base64'); await page.context().close(); return shot;
}
const sheet = async (file, cells, quality = 82) => {
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 })).newPage();
  await page.setContent(`<style>body{margin:0;display:inline-flex;gap:14px;padding:14px;background:#fff;font:15px system-ui;color:#171717}figure{margin:0}img{display:block;margin-top:6px;height:440px}</style>${cells.map(([text, src]) => `<figure>${text}<img src="${src}"></figure>`).join('')}`);
  await page.waitForTimeout(300); await page.locator('body').screenshot({ path: here(file), type: 'jpeg', quality }); await page.context().close();
};
/** Three pictures of the part beside its model: at rest, a hit, and the other mode. */
const beside = async (name, models, mode, which, ms) => sheet(`${name}-beside-model.jpg`, [...models, ['the handpan', await pan(name, mode)], [`a hit, after ${ms} ms`, await pan(name, mode, which, ms)], [`the other mode, a hit`, await pan(name, mode === 'dark' ? 'light' : 'dark', which, ms)]]);
/** Tiles of the board in one look. */
const tiles = async (name, mode, parts) => { const page = await open(`${BOARD}?theme=${name}&mode=${mode}`, 1440, 900), out = []; for (const part of parts) out.push([`this look: ${part}`, 'data:image/png;base64,' + (await page.locator(`#grid [data-cell="${part}"]`).screenshot()).toString('base64')]); await page.context().close(); return out; };

const jobs = {
  async ram() {
    const page = await open(RAM);
    await page.getByText('PLAN TODAY').click();
    // Work has three fields; Personal opens one at a time
    for (const [slot, words] of [['work', ['Send the plan', 'Read the notes']], ['personal', ['Stretch', 'Long run']]]) {
      await page.locator(`.tile-main[aria-label^="${slot}" i]`).click(); await page.waitForTimeout(400);
      for (const word of words) { const empty = page.locator('#slot input[data-new]').first(); if (!await empty.count()) await page.locator('#slot .add').click(); await empty.click(); await page.keyboard.type(word); await page.keyboard.press('Enter'); await page.waitForTimeout(400); }
      await page.locator('#slot-done').click(); await page.waitForTimeout(400);
    }
    await page.locator('nav button, [role=tab], .tab').filter({ hasText: /^today$/i }).first().click(); await page.waitForTimeout(500);
    await page.locator('[data-item]').first().click(); await page.locator('[data-item]').nth(2).click(); await page.waitForTimeout(500);
    await beside('ram', [['the app: the day, two things done', await cut(page, { x: 0, y: 0, width: 390, height: 440 })]], 'light', [2, 5], 330);
  },
  async rdr() { const page = await open(RDR, 390, 844, { colorScheme: 'dark' }); await page.getByRole('button', { name: /play/i }).first().click(); await page.waitForTimeout(2600); await beside('rdr', [['the app: the radar', await cut(page, { x: 0, y: 0, width: 390, height: 430 })]], 'dark', [0, 3, 7], 330); },
  async wado() {
    const page = await open(WADO, 390, 844), pictures = readFileSync(process.env.WADO_HTML ?? '/dev/null', 'utf8'), from = name => `data:image/jpeg;base64,${pictures.match(new RegExp(`"${name}":"data:image/\\w+;base64,([^"]+)"`))?.[1]}`;
    await beside('wado', [['the app', await cut(page, { x: 0, y: 70, width: 390, height: 600 })], ...(pictures ? [['its diagram of a kata', from('pinan-nidan_embusen')], ['its feet of the stances', from('foot_positions_2')]] : [])], 'light', [0, 3, 5], 260);
  },
  async academy() { const page = await open(`${LEARNING}kit/academy/index.html`); await beside('academy', [['the site: lines round a core', await cut(page, { x: 0, y: 60, width: 390, height: 440 })], ...(await tiles('academy', 'light', ['sheet']))], 'light', [0, 5], 150); },
  async portfolio() { const page = await open(`${PORTFOLIO}`); await page.locator('.terrain').first().scrollIntoViewIfNeeded(); await page.waitForTimeout(400); const box = await page.locator('.terrain').first().boundingBox(); await beside('portfolio', [['the site: one peak for each project', await cut(page, { x: 0, y: box.y, width: 390, height: box.height })]], 'light', [0, 5], 200); },
  async rlx() { await beside('rlx', await tiles('rlx', 'light', ['sheet', 'pager']), 'light', [0, 5], 160); },
  async eightbit() { await beside('eightbit', await tiles('eightbit', 'light', ['sheet', 'switch']), 'light', [0, 2, 5], 300); },
  async fantasy() { await beside('fantasy', await tiles('fantasy', 'dark', ['sheet', 'toast']), 'dark', [0, 3], 120); },
  async scifi() { await beside('scifi', await tiles('scifi', 'dark', ['sheet', 'pager']), 'dark', [0, 4], 130); },
  async repairs() {
    const old = here('../../../node_modules/.i1-handpan.html'), before = execFileSync('git', ['show', '2e4ca1a:docs/plans/i1/handpan.html'], { cwd: here('.'), maxBuffer: 1e8 });
    const { writeFileSync, rmSync } = await import('node:fs'); writeFileSync(old, before);
    try { await sheet('repairs.jpg', [['minimal, before', await pan('minimal', 'light', null, 0, 330, 440, 'file://' + old)], ['now', await pan('minimal', 'light', null, 0, 330)], ['a hit', await pan('minimal', 'light', [1, 5], 130, 330)], ['rstr, before', await pan('rstr', 'light', null, 0, 330, 440, 'file://' + old)], ['now, with its data line', await pan('rstr', 'light', null, 0, 330)], ['the third print', await pan('rstr', 'light', [2, 5], 330, 330)]]); } finally { rmSync(old, { force: true }); }
  },
  async all() { const page = await open(PAGE, 1700, 1000, { deviceScaleFactor: 1 }); await page.addStyleTag({ content: '.row{grid-template-columns:repeat(5,1fr)!important}.host{height:340px!important}header{display:none!important}' }); await page.waitForTimeout(600); await page.screenshot({ path: here('all-13.jpg'), type: 'jpeg', quality: 80, fullPage: true }); },
  async board() {
    const phone = await open(`${BOARD}?theme=ram`, 390, 844), desk = await open(`${BOARD}?theme=fantasy&mode=dark`, 1440, 900);
    for (const p of [phone, desk]) { await p.locator('#instruments').evaluate(e => e.scrollIntoView()); await p.waitForTimeout(700); }
    const phoneAll = await open(`${BOARD}?theme=rlx&mode=light&part=handpan`, 1440, 900);
    await sheet('board.jpg', [['on a phone', await cut(phone)], ['on a wide screen', await cut(desk)], ['one instrument in all looks', await cut(phoneAll)]]);
  },
};
const only = process.env.ONLY?.split(',') ?? Object.keys(jobs);
for (const [i, r] of (await Promise.allSettled(only.map(n => jobs[n]()))).entries()) if (r.status === 'rejected') { console.log(only[i], String(r.reason).slice(0, 500)); process.exitCode = 1; }
await browser.close();
