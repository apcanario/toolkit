// The pictures of docs/plans/i5/: the mixer of each look beside its model, the page, and a finger that is down. It wants five apps, running (groovebox and rstr built with `npx vite build`, ram from www/, academy from kit/academy/):
//   node docs/plans/i5/shots.mjs <groovebox> <esc> <ram> <rdr> <rstr> <academy>      six addresses, for example http://localhost:8201/
// and ui/gallery/out/switchboard.html (ui/gallery/board_build.py --one-file) for the parts of the other looks: wado loads its scripts from another host, and portfolio is made from the pages of other repos.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), here = p => fileURLToPath(new URL(p, import.meta.url)), [GRV, ESC, RAM, RDR, RSTR, ACADEMY] = process.argv.slice(2);
const PAGE = 'file://' + here('dials.html'), BOARD = 'file://' + here('../../../ui/gallery/out/switchboard.html'), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const open = async (url, width = 390, height = 844, more = {}) => { const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, serviceWorkers: 'block', colorScheme: 'light', ...more })).newPage(); page.setDefaultTimeout(8000); await page.goto(url); await page.waitForTimeout(1200); return page; };
const cut = async (page, clip) => 'data:image/png;base64,' + (await page.screenshot({ clip })).toString('base64');
const grown = (b, by) => ({ x: Math.max(0, b.x - by), y: Math.max(0, b.y - by), width: b.width + 2 * by, height: b.height + 2 * by });
/** One look of the page, with a value that is held or without. */
const mine = async (look, mode = 'light', width = 366) => { const page = await open(PAGE, 390, 900, { colorScheme: mode }), cell = page.locator(`[data-look="${look}"]`); await cell.evaluate(h => { for (const m of h.shadowRoot.querySelectorAll('[data-part="meter"]')) { m.style.setProperty('--level', '.62'); m.style.setProperty('--peak', '.8'); } h.scrollIntoView({ block: 'center' }); }); await page.waitForTimeout(150); const shot = await cut(page, await cell.boundingBox()); await page.context().close(); return [shot, width]; };
const parts = async (look, mode = 'light') => { const page = await open(`${BOARD}?theme=${look}&mode=${mode}`, 390, 1400), shot = await cut(page, { x: 0, y: 130, width: 390, height: 560 }); await page.context().close(); return [shot, 376]; };
const sheet = async (file, cells, quality = 76) => { const page = await (await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 })).newPage(); await page.setContent(`<style>body{margin:0;display:inline-flex;gap:16px;padding:16px;background:#fff;font:15px system-ui;color:#171717}figure{margin:0}img{display:block;margin-top:6px}</style>${cells.map(([text, [src, width]]) => `<figure>${text}<img src="${src}" style="width:${width}px"></figure>`).join('')}`); await page.waitForTimeout(300); await page.locator('body').screenshot({ path: here(file), type: 'jpeg', quality }); await page.context().close(); };

const jobs = {
  async grv() {
    const page = await open(GRV, 1280, 800), phone = await open(GRV), box = async s => page.locator(s).first().boundingBox();
    await page.locator('button').filter({ hasText: /^advanced$/i }).first().click();
    await page.locator('button').filter({ hasText: /^\s*mix\s*$/i }).last().click(); await page.waitForTimeout(500);
    const f = await box('.fader'), last = await page.locator('.fader').last().boundingBox(), bpm = await box('.pill.drag');
    await phone.locator('nav button, .tabs button, [role=tab]').filter({ hasText: /layer 1/i }).last().click(); await phone.waitForTimeout(500);
    const d = await phone.locator('.dials').first().boundingBox();
    await sheet('grv-beside-app.jpg', [['the app: the dials of layer 1', [await cut(phone, grown(d, 8)), d.width + 16]], ['the app: its faders', [await cut(page, grown({ ...f, width: last.x + last.width - f.x }, 8)), last.x + last.width - f.x + 16]], ['the app: the tempo', [await cut(page, grown(bpm, 10)), bpm.width + 20]], ['groovebox', await mine('grv')]]);
  },
  async first() {
    const esc = await open(ESC), ram = await open(RAM);
    const pan = [await cut(esc, { x: 0, y: 230, width: 390, height: 390 }), 340];
    await ram.locator('.tabs button').filter({ hasText: /plan/i }).click(); await ram.waitForTimeout(400);
    await sheet('esc-ram-beside-app.jpg', [['the app: the pan', pan], ['esc', await mine('esc', 'dark')], ['the app: the hues of Plan', [await cut(ram, { x: 0, y: 80, width: 390, height: 540 }), 376]], ['ram', await mine('ram')]]);
  },
  async second() {
    const rdr = await open(RDR, 390, 1100, { colorScheme: 'dark' }), a = await open(ACADEMY, 900, 900);
    await sheet('rdr-academy-beside-app.jpg', [['the app: the radar', [await cut(rdr, { x: 0, y: 0, width: 390, height: 560 }), 366]], ['rdr', await mine('rdr', 'dark')], ['the site: its contour lines', [await cut(a, { x: 0, y: 56, width: 900, height: 740 }), 480]], ['academy', await mine('academy')]]);
  },
  async third() {
    const rstr = await open(RSTR);
    await sheet('rstr-wado-beside-app.jpg', [['the app: a poster on its stage', [await cut(rstr, { x: 0, y: 55, width: 390, height: 560 }), 366]], ['rstr', await mine('rstr')], ['the parts of wado', await parts('wado')], ['wado', await mine('wado')]]);
  },
  async fourth() { await sheet('rlx-portfolio-beside-parts.jpg', [['the parts of rlx', await parts('rlx')], ['rlx', await mine('rlx')], ['the parts of portfolio', await parts('portfolio')], ['portfolio', await mine('portfolio')]]); },
  async fifth() { await sheet('minimal-fantasy-beside-parts.jpg', [['the parts of minimal', await parts('minimal')], ['minimal', await mine('minimal')], ['the parts of fantasy', await parts('fantasy', 'dark')], ['fantasy', await mine('fantasy', 'dark')]]); },
  async sixth() { await sheet('scifi-eightbit-beside-parts.jpg', [['the parts of scifi', await parts('scifi', 'dark')], ['scifi', await mine('scifi', 'dark')], ['the parts of eightbit', await parts('eightbit')], ['eightbit', await mine('eightbit')]]); },
  /** All looks, and in each of them a finger on the tempo, on Echo and on Bass. */
  async page() {
    for (const [mode, file] of [['light', 'all-day.jpg'], ['dark', 'all-night.jpg']]) {
      const page = await open(PAGE, 1440, 1000, { colorScheme: mode, deviceScaleFactor: 1 });
      await page.evaluate(() => { for (const h of document.querySelectorAll('.host')) { for (const m of h.shadowRoot.querySelectorAll('[data-part="meter"]')) { m.style.setProperty('--level', '.62'); m.style.setProperty('--peak', '.8'); } for (const n of ['tempo', 'echo', 'bass']) h.shadowRoot.querySelector(`[data-name="${n}"]`).toggleAttribute('data-down', true); } });
      await page.waitForTimeout(500);
      await page.screenshot({ path: here(file), type: 'jpeg', quality: 52, fullPage: true });
    }
    const cells = [];
    for (const mode of ['light', 'dark']) { const page = await open(PAGE, 390, 844, { colorScheme: mode }); cells.push([mode, ['data:image/png;base64,' + (await page.screenshot()).toString('base64'), 390]]); }
    await sheet('phone.jpg', cells);
  },
};
const only = process.env.ONLY?.split(',') ?? Object.keys(jobs);
for (const [i, r] of (await Promise.allSettled(only.map(n => jobs[n]()))).entries()) if (r.status === 'rejected') { console.log(only[i], String(r.reason).slice(0, 400)); process.exitCode = 1; }
await browser.close();
