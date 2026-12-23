// The pictures of docs/plans/i3/: each pad beside its model, and the page. It wants the three apps, running (groovebox built with `npx vite build`):
//   node docs/plans/i3/shots.mjs <rdr> <groovebox> <ram>      three addresses, for example http://localhost:8201/
// and ui/gallery/out/switchboard.html (ui/gallery/board_build.py --one-file) for the parts of scifi.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), here = p => fileURLToPath(new URL(p, import.meta.url)), [RDR, GRV, RAM] = process.argv.slice(2);
const PAGE = 'file://' + here('pads.html'), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM, args: ['--autoplay-policy=no-user-gesture-required'] });
const open = async (url, width = 390, height = 844, more = {}) => { const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, serviceWorkers: 'block', colorScheme: 'dark', ...more })).newPage(); await page.goto(url); await page.waitForTimeout(1200); return page; };
const cut = async (page, clip) => 'data:image/png;base64,' + (await page.screenshot({ clip })).toString('base64');
/** Real fingers on a box, each from one place to another in 14 moves, x and y 0 to 1 from the corner at the top left; they stay down. */
const drag = async (page, r, ways) => {
  const cdp = await page.context().newCDPSession(page), points = i => ways.map(([x0, y0, x1, y1], id) => ({ id, x: r.x + r.width * (x0 + (x1 - x0) * i / 14), y: r.y + r.height * (y0 + (y1 - y0) * i / 14 + 0.05 * Math.sin(i / 2.4) * (i < 14)) }));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points(0) });
  for (let i = 1; i <= 14; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: points(i) }); await page.waitForTimeout(22); }
};
/** The settings of rdr itself: the notes of A minor from 53 to 79, those of its first chord wide, and a note that ends with the finger (clock.js, padRange and scalePcs). */
const asRdr = host => {
  const part = host.shadowRoot.querySelector('[data-part]'), y = part.querySelector('[data-el="y"]'), names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  Object.assign(y, { min: 53, max: 79, step: 'any' }); part.dataset.release = 'none';
  for (let n = 53; n < 80; n++) if ([0, 2, 3, 5, 7, 8, 10].includes((n + 3) % 12)) { const l = document.createElement('span'); Object.assign(l.dataset, { el: 'lane', value: n, at: n }); if ([9, 0, 4, 7].includes(n % 12)) l.dataset.wide = ''; l.className = 'pitch'; l.textContent = names[n % 12] + (Math.floor(n / 12) - 1); y.before(l); }
};
const RDR_WAYS = [[0.2, 0.7, 0.45, 0.74], [0.6, 0.2, 0.4, 0.26], [0.85, 0.5, 0.65, 0.57]], ONE = [[0.4, 0.6, 0.6, 0.42]];
/** One cell of the page in a size of its own, with fingers down or without. */
const mine = async (look, pad, width, height, ways, mode, set) => {
  const page = await open(PAGE, Math.max(480, width + 40), 900, { colorScheme: mode }), cell = page.locator(`[data-look="${look}"][data-pad="${pad}-pad"]`);
  await page.addStyleTag({ content: `.host{height:${height}px!important;width:${width}px;border-radius:0!important}` });
  await cell.evaluate(h => h.scrollIntoView({ block: 'center' }));
  if (set) await cell.evaluate(set);
  await page.waitForTimeout(80);
  if (ways) await drag(page, await cell.locator('[data-el="surface"]').boundingBox(), ways);
  await page.waitForTimeout(120);
  const shot = await cut(page, await cell.boundingBox());
  await page.context().close();
  return shot;
};
/** Pictures side by side, each with its line. */
const sheet = async (file, cells, quality = 80) => { const page = await (await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 })).newPage(); await page.setContent(`<style>body{margin:0;display:inline-flex;gap:16px;padding:16px;background:#fff;font:15px system-ui;color:#171717}figure{margin:0}img{display:block;margin-top:6px}</style>${cells.map(([text, src, width]) => `<figure>${text}<img src="${src}" style="width:${width}px"></figure>`).join('')}`); await page.waitForTimeout(300); await page.locator('body').screenshot({ path: here(file), type: 'jpeg', quality }); await page.context().close(); };

const jobs = {
  async rdr() {
    const pad = await open(RDR), bloom = await open(RDR);
    await pad.locator('#view').click();
    await drag(pad, await pad.locator('#cv').boundingBox(), RDR_WAYS);
    await bloom.locator('#view').click(); await bloom.locator('#view').click(); await bloom.locator('#play').click(); await bloom.waitForTimeout(2500);
    await sheet('rdr-beside-app.jpg', [['the app: the pad', await cut(pad, { x: 12, y: 12, width: 366, height: 366 }), 366], ['touch pad, with the notes of rdr', await mine('rdr', 'touch', 390, 390, RDR_WAYS, 'dark', asRdr), 366], ['the app: bloom, and the strip', await cut(bloom, { x: 12, y: 12, width: 366, height: 402 }), 366], ['harmony pad', await mine('rdr', 'harmony', 366, 436, ONE, 'dark'), 366]]);
  },
  async grv() {
    const xy = await open(GRV), lanes = await open(GRV);
    await xy.locator('nav button, .tabs button, [role=tab]').filter({ hasText: /layer 1/i }).last().click(); await xy.waitForTimeout(500);
    const box = await xy.locator('.xy').first().boundingBox();
    await drag(xy, box, ONE);
    await lanes.locator('[data-harmony]').click(); await lanes.waitForTimeout(500);
    const strip = await lanes.locator('.hstrip').boundingBox(), body = await lanes.locator('.hlanes').boundingBox();
    await drag(lanes, body, ONE);
    const edge = b => ({ x: b.x - 10, y: b.y - 10, width: b.width + 20, height: b.height + 20 });
    await sheet('grv-beside-app.jpg', [['the app: layer 1', await cut(xy, edge(box)), box.width + 20], ['touch pad', await mine('grv', 'touch', box.width + 20, box.height + 20, ONE, 'light'), box.width + 20], ['the app: harmony', await cut(lanes, edge({ ...strip, height: body.y + body.height - strip.y })), strip.width + 20], ['harmony pad', await mine('grv', 'harmony', strip.width + 20, body.y + body.height - strip.y + 20, ONE, 'light'), strip.width + 20]]);
  },
  async ram() {
    const plan = await open(RAM, 390, 700), parked = await open(RAM, 390, 700);
    await plan.locator('.tabs button').filter({ hasText: /plan/i }).click(); await plan.waitForTimeout(500);
    const board = await plan.locator('#plan-board').boundingBox();
    // a day with four slots
    for (const name of ['Family', 'Sports']) { await plan.locator('.tile.open').first().click(); await plan.waitForTimeout(300); await plan.locator('.pick').filter({ hasText: new RegExp(name, 'i') }).first().click(); await plan.waitForTimeout(300); const done = plan.locator('#slot .btn').last(); if (await plan.locator('#slot').isVisible()) await done.click(); await plan.waitForTimeout(300); }
    await parked.locator('.tabs button').filter({ hasText: /plan/i }).click(); await parked.waitForTimeout(400); await parked.locator('.tile.open').first().click(); await parked.waitForTimeout(400);
    await sheet('ram-beside-app.jpg', [['the app: the board of Plan', await cut(plan, board), 390], ['touch pad', await mine('ram', 'touch', 390, Math.round(board.height), ONE, 'light'), 390], ['the app: the hues of the slots', await cut(parked, { x: 0, y: 0, width: 390, height: 430 }), 390], ['harmony pad', await mine('ram', 'harmony', 390, 430, ONE, 'light'), 390]]);
  },
  async scifi() {
    const page = await open('file://' + here('../../../ui/gallery/out/switchboard.html') + '?theme=scifi&mode=dark', 390, 1400);
    await sheet('scifi-beside-parts.jpg', [['the parts of scifi', await cut(page, { x: 0, y: 130, width: 390, height: 440 }), 390], ['touch pad', await mine('scifi', 'touch', 390, 440, ONE, 'dark'), 390], ['harmony pad', await mine('scifi', 'harmony', 390, 440, ONE, 'dark'), 390], ['harmony pad, by day', await mine('scifi', 'harmony', 390, 440, ONE, 'light'), 390]]);
  },
  async page() {
    const cells = [];
    for (const mode of ['light', 'dark']) { const page = await open(PAGE, 390, 844, { colorScheme: mode, deviceScaleFactor: 1 }); cells.push([mode, 'data:image/png;base64,' + (await page.screenshot({ fullPage: true })).toString('base64'), 260]); }
    await sheet('phone.jpg', cells, 78);
    const wide = await open(PAGE, 1440, 1060, { deviceScaleFactor: 1 });
    await wide.screenshot({ path: here('desktop-1440.jpg'), type: 'jpeg', quality: 82 });
  },
};
const only = process.env.ONLY?.split(',') ?? Object.keys(jobs);
for (const [i, r] of (await Promise.allSettled(only.map(n => jobs[n]()))).entries()) if (r.status === 'rejected') { console.log(only[i], String(r.reason).slice(0, 400)); process.exitCode = 1; }
await browser.close();
