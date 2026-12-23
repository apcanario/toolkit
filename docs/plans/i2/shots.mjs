// The pictures of docs/plans/i2/: each look beside its model, the test of the quiet hit, and the board. It wants the apps as they are on main, running:
//   node docs/plans/i2/shots.mjs <ram> <rdr> <wado-ryu> <learning> <portfolio>      five addresses, each the root of the site; wado-ryu asks cdnjs for React: LIBS=<folder with the four files> gives them from there
// and ui/gallery/out/switchboard.html (ui/gallery/board_build.py --one-file) for the looks that have no page of their own. ONLY=ram,rdr makes only these.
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
const sheet = async (file, cells, quality = 82, columns = 0) => {
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 })).newPage();
  await page.setContent(`<style>body{margin:0;display:inline-flex;gap:14px;padding:14px;background:#fff;font:15px system-ui;color:#171717}figure{margin:0}img{display:block;margin-top:6px;height:440px}${columns ? `body{display:inline-grid;grid-template-columns:repeat(${columns},max-content);gap:8px;font-size:12px}img{height:auto}` : ''}</style>${cells.map(([text, src]) => `<figure>${text}<img src="${src}"></figure>`).join('')}`);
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
    await page.locator('#today-baseline').evaluate(e => e.remove()); await page.waitForTimeout(200); // the row of the person's own habits is not for a picture
    await beside('ram', [['the app: the day, two things done', await cut(page, { x: 0, y: 0, width: 390, height: 440 })]], 'light', [2, 5], 120);
  },
  async rdr() { const page = await open(RDR, 390, 844, { colorScheme: 'dark' }); await page.getByRole('button', { name: /play/i }).first().click(); await page.waitForTimeout(2600); await beside('rdr', [['the app: the radar', await cut(page, { x: 0, y: 0, width: 390, height: 430 })]], 'dark', [0, 3, 7], 150); },
  async wado() { const page = await open(WADO, 390, 844); await beside('wado', [['the app', await cut(page, { x: 0, y: 70, width: 390, height: 600 })], ...await tiles('wado', 'light', ['card', 'pager'])], 'light', [0, 3, 5], 260); },
  async academy() { const page = await open(`${LEARNING}kit/academy/index.html`); await beside('academy', [['the site: lines round a core', await cut(page, { x: 0, y: 60, width: 390, height: 440 })], ...(await tiles('academy', 'light', ['sheet']))], 'light', [0, 5], 150); },
  async portfolio() { const page = await open(`${PORTFOLIO}`); await page.locator('.terrain').first().scrollIntoViewIfNeeded(); await page.waitForTimeout(400); const box = await page.locator('.terrain').first().boundingBox(); await beside('portfolio', [['the site: one peak for each project', await cut(page, { x: 0, y: box.y, width: 390, height: box.height })]], 'light', [0, 5], 200); },
  async rlx() { await beside('rlx', await tiles('rlx', 'light', ['sheet', 'pager']), 'light', [0, 5], 160); },
  async eightbit() { await beside('eightbit', await tiles('eightbit', 'light', ['sheet', 'switch']), 'light', [0, 2, 5], 300); },
  async fantasy() { await beside('fantasy', await tiles('fantasy', 'dark', ['sheet', 'toast']), 'dark', [0, 3], 120); },
  async scifi() { await beside('scifi', await tiles('scifi', 'dark', ['sheet', 'pager']), 'dark', [0, 4], 130); },
  // the first four looks: their models are in the pictures of step I1, and nobody needs the three apps again for this
  async first() {
    const cells = [];
    for (const [name, file, x, high, words, mode] of [['esc', 'esc-beside-app', 16, 424, 'esc: the app', 'dark'], ['grv', 'grv-beside-app', 16, 598, 'grv: the app', 'light'], ['rstr', 'rstr-beside-app', 422, 438, 'rstr: a poster of the app', 'light'], ['minimal', 'minimal-beside-parts', 16, 598, 'minimal: its other parts', 'light']]) {
      const page = await open('file://' + here(`../i1/${file}.jpg`), 1700, 900, { deviceScaleFactor: 1 });
      await page.locator('img').evaluate(i => { i.style.cssText = 'position:absolute;left:0;top:0;margin:0;width:auto;height:auto'; });
      cells.push([words, await cut(page, { x, y: 42, width: 390, height: high })], ['the handpan, a hit', await pan(name, mode, [0, 5], 120)]); await page.context().close();
    }
    await sheet('first-four-beside-models.jpg', cells, 80);
  },
  // the test of the brief: eight notes in one second, and then five fingers that stay down. What one sees 60 ms after the last of the eight, and 90 ms after the five
  async stress() {
    const page = await open(PAGE, 480, 900, { deviceScaleFactor: 1 }), cells = [];
    await page.addStyleTag({ content: 'header{position:static!important}.row{display:block!important}.host{width:288px!important;height:316px!important}' });
    for (const mode of (process.env.MODES ?? 'light').split(',')) {
      if (mode === 'dark') await page.locator('#dark').click();
      for (const name of await page.locator('.host').evaluateAll(all => all.map(h => h.dataset.look))) {
        const host = page.locator(`[data-look="${name}"]`); await host.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
        for (const five of [false, true]) {
          await page.evaluate(async ([name, five]) => {
            const root = document.querySelector(`[data-look="${name}"]`).shadowRoot, fields = [...root.querySelectorAll('[data-el="field"]')], rest = ms => new Promise(done => setTimeout(done, ms));
            const send = (i, type) => { const r = fields[i].getBoundingClientRect(); fields[i].dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, clientX: r.x + r.width * 0.6, clientY: r.y + r.height * 0.6, pointerId: 40 + i, button: 0, buttons: 1 })); };
            if (five) for (const i of [0, 1, 4, 5, 8]) send(i, 'pointerdown'); else for (const i of [0, 3, 5, 7, 8, 6, 4, 2]) { send(i, 'pointerdown'); await rest(60); send(i, 'pointerup'); if (i !== 2) await rest(65); }
            await rest(five ? 90 : 0);
            for (const a of root.getAnimations()) a.pause();
            window.kept = window.requestAnimationFrame; window.requestAnimationFrame = () => 0;
          }, [name, five]);
          cells.push([`${name}: ${five ? 'five fingers' : 'eight notes in a second'}`, 'data:image/png;base64,' + (await host.screenshot({ animations: 'allow' })).toString('base64')]);
          await page.evaluate(([name, five]) => { window.requestAnimationFrame = window.kept; const root = document.querySelector(`[data-look="${name}"]`).shadowRoot; for (const a of root.getAnimations()) a.play(); if (five) for (const i of [0, 1, 4, 5, 8]) root.querySelectorAll('[data-el="field"]')[i].dispatchEvent(new PointerEvent('pointerup', { bubbles: true, composed: true, pointerId: 40 + i })); }, [name, five]);
          await page.waitForTimeout(five ? 100 : 1600);
        }
      }
    }
    await sheet('eight-notes-five-fingers.jpg', cells, +(process.env.Q ?? 45), 8);
  },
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
