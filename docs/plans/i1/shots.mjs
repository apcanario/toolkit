// The pictures of docs/plans/i1/: each look beside its model, and the page. It wants the three apps, running:
//   node docs/plans/i1/shots.mjs <esc> <groovebox> <rstr>      three addresses, for example http://localhost:8101/
// and ui/gallery/out/switchboard.html (ui/gallery/board_build.py --one-file) for the parts of minimal.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), here = p => fileURLToPath(new URL(p, import.meta.url)), [ESC, GRV, RSTR] = process.argv.slice(2);
const PAGE = 'file://' + here('handpan.html'), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM, args: ['--autoplay-policy=no-user-gesture-required'] });
const open = async (url, width, height, more = {}) => { const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, serviceWorkers: 'block', colorScheme: 'dark', ...more })).newPage(); await page.goto(url); if (url === PAGE && more.colorScheme === 'light') await page.locator('#dark').click(); await page.waitForTimeout(1500); return page; };
const cut = async (page, box) => 'data:image/png;base64,' + (await page.screenshot({ clip: box })).toString('base64');
const boxOf = (page, selector) => page.locator(selector).first().boundingBox();
/** Hit fields of one look on the page, and stop its moves at `ms`. */
const hit = (page, look, which, ms) => page.evaluate(async ([look, which, ms]) => {
  const root = document.querySelector(`[data-look="${look}"]`).shadowRoot, fields = [...root.querySelectorAll('[data-el="field"]')], t0 = performance.now(), real = performance.now.bind(performance);
  for (const i of which) { const r = fields[i].getBoundingClientRect(), o = { bubbles: true, composed: true, clientX: r.x + r.width * 0.6, clientY: r.y + r.height * 0.6, pointerId: 40 + i, button: 0, buttons: 1 }; fields[i].dispatchEvent(new PointerEvent('pointerdown', o)); fields[i].dispatchEvent(new PointerEvent('pointerup', o)); }
  for (const a of root.getAnimations()) { a.pause(); a.currentTime = ms; }
  while (real() - t0 < ms) await new Promise(requestAnimationFrame);
  // the drawing on a canvas has its last frame: no more of them
  window.requestAnimationFrame = () => 0;
}, [look, which, ms]);
const look = async (name, width, height, which, ms, mode = 'dark') => { const page = await open(PAGE, Math.max(500, width + 40), 900, { colorScheme: mode }); await page.addStyleTag({ content: `.host{height:${height}px!important;width:${width}px;border-radius:0!important}` }); await page.locator(`[data-look="${name}"]`).scrollIntoViewIfNeeded(); await page.waitForTimeout(200); if (which) await hit(page, name, which, ms); const shot = await cut(page, await boxOf(page, `[data-look="${name}"]`)); await page.context().close(); return shot; };
/** Pictures side by side, each with its line. */
const sheet = async (file, cells, quality = 80) => { const page = await (await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 })).newPage(); await page.setContent(`<style>body{margin:0;display:inline-flex;gap:16px;padding:16px;background:#fff;font:15px system-ui;color:#171717}figure{margin:0}img{display:block;margin-top:6px}</style>${cells.map(([text, src, width]) => `<figure>${text}<img src="${src}" style="width:${width}px"></figure>`).join('')}`); await page.waitForTimeout(300); await page.locator('body').screenshot({ path: here(file), type: 'jpeg', quality }); await page.context().close(); };

const jobs = {
  async esc() {
    const shots = [];
    for (const press of [false, true]) {
      const page = await open(ESC, 390, 844);
      await page.locator('#mode [data-mode=play]').click(); await page.waitForTimeout(500);
      if (press) await page.evaluate(() => { for (const n of [-1, 3]) document.querySelector(`#pan [data-n="${n}"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 50 + n, button: 0 })); dispatchEvent(new PointerEvent('pointerup', { pointerId: 49 })); dispatchEvent(new PointerEvent('pointerup', { pointerId: 53 })); });
      if (press) await page.waitForFunction(() => document.querySelectorAll('.hit').length > 1);
      if (press) await page.evaluate(() => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = 180; } });
      const b = await boxOf(page, '#pan');
      shots.push([`the app, ${press ? 'a hit' : 'at rest'}`, await cut(page, { x: 0, y: b.y - 40, width: 390, height: 426 }), 390]);
    }
    const mine = [];
    for (const which of [null, [0, 4]]) { const page = await open(PAGE, 500, 900); await page.addStyleTag({ content: `.host{height:844px!important;width:390px;border-radius:0!important}` }); await page.locator('[data-look="esc"]').evaluate(h => h.scrollIntoView()); if (which) await hit(page, 'esc', which, 180); const b = await boxOf(page, '[data-look="esc"] .pan'), h = await boxOf(page, '[data-look="esc"]'); mine.push([`the part, ${which ? 'a hit' : 'at rest'}`, await cut(page, { x: h.x, y: b.y - 40, width: 390, height: 426 }), 390]); }
    await sheet('esc-beside-app.jpg', [shots[0], mine[0], shots[1], mine[1]]);
  },
  async grv() {
    const phone = await open(GRV, 390, 844), desk = await open(GRV, 1180, 820);
    for (const p of [phone, desk]) await p.getByRole('button', { name: 'Play', exact: true }).first().click();
    await phone.locator('nav button, .tabs button, [role=tab]').filter({ hasText: /layer 1/i }).last().click();
    await phone.waitForTimeout(2600);
    await sheet('grv-beside-app.jpg', [['the app: window, dials (layer 1)', await cut(phone, { x: 0, y: 60, width: 390, height: 600 }), 390], ['the app: pads (a wide screen)', await cut(desk, { x: 0, y: 134, width: 672, height: 612 }), 659], ['the part, a hit', await look('grv', 390, 600, [0, 4, 7], 260, 'light'), 390]]);
  },
  async rstr() {
    const page = await open(RSTR, 390, 844), found = [];
    // shuffle until the engine draws its rings, and two shapes over each other
    for (const [word, name] of [['Rings', 'rings'], ['Overprint', 'overprint']]) for (let i = 0; i < 120; i++) { await page.getByText('SHUFFLE').click(); await page.waitForTimeout(110); if (!(await page.locator('body').innerText()).includes(word)) continue; await page.waitForTimeout(600); found.push([`the app: ${name}`, await cut(page, { x: 0, y: 54, width: 390, height: 440 }), 390]); break; }
    await sheet('rstr-beside-app.jpg', [...found, ['the part, a hit', await look('rstr', 390, 440, [2, 5], 330, 'light'), 390], ['the part, by night', await look('rstr', 390, 440, [1, 6], 330, 'dark'), 390]]);
  },
  async minimal() {
    const page = await open('file://' + here('../../../ui/gallery/out/switchboard.html') + '?theme=minimal&mode=light', 390, 1400);
    await sheet('minimal-beside-parts.jpg', [['the parts of minimal', await cut(page, { x: 0, y: 44, width: 390, height: 700 }), 390], ['the handpan, at rest', await look('minimal', 390, 700, null, 0, 'light'), 390], ['a hit', await look('minimal', 390, 700, [1, 4], 150, 'light'), 390], ['0.6 s later', await look('minimal', 390, 700, [1, 4], 750, 'light'), 390]]);
  },
  async page() {
    const cells = [];
    for (const mode of ['light', 'dark']) { const page = await open(PAGE, 390, 844, { colorScheme: mode, deviceScaleFactor: 1 }); cells.push([mode, 'data:image/png;base64,' + (await page.screenshot({ fullPage: true })).toString('base64'), 390]); }
    await sheet('phone.jpg', cells, 78);
    const wide = await open(PAGE, 1440, 760, { deviceScaleFactor: 1 });
    await wide.screenshot({ path: here('desktop-1440.jpg'), type: 'jpeg', quality: 82 });
  },
  async moves() {
    const cells = [];
    for (const name of ['esc', 'grv', 'rstr', 'minimal']) for (const ms of [40, 300, 1000]) cells.push([`${name}, ${ms} ms`, await look(name, 300, 400, [0, 3], ms, 'esc grv'.includes(name) ? 'dark' : 'light'), 230]);
    await sheet('moves.jpg', cells, 80);
  },
};
const only = process.env.ONLY?.split(',') ?? Object.keys(jobs);
for (const [i, r] of (await Promise.allSettled(only.map(n => jobs[n]()))).entries()) if (r.status === 'rejected') { console.log(only[i], String(r.reason).slice(0, 400)); process.exitCode = 1; }
await browser.close();
