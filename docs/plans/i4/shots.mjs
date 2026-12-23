// The pictures of docs/plans/i4/: each look beside its model, four fingers in all looks, and the board. It wants the apps as they are on main, in one folder that is served:
//   node docs/plans/i4/shots.mjs <address>      with esc/, wado-ryu/, learning/, rstr/dist/ (npx vite build), and ram/www/ under it
// wado-ryu asks cdnjs for React: LIBS=<folder with the four files> gives them from there. Also ui/gallery/out/switchboard.html (ui/gallery/board_build.py --one-file). ONLY=esc,board makes only these.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), here = p => fileURLToPath(new URL(p, import.meta.url)), APPS = process.argv[2]?.replace(/\/?$/, '/');
const PAGE = 'file://' + here('pads.html'), BOARD = 'file://' + here('../../../ui/gallery/out/switchboard.html'), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const open = async (url, width = 390, height = 844, more = {}) => {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1.5, serviceWorkers: 'block', colorScheme: 'light', ...more })).newPage();
  if (process.env.LIBS) await page.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'text/javascript', body: readFileSync(`${process.env.LIBS}/${new URL(r.request().url()).pathname.split('/').pop()}`) }));
  await page.goto(url); await page.waitForTimeout(1800); return page;
};
const png = async (what, options = {}) => 'data:image/png;base64,' + (await what.screenshot(options)).toString('base64');
const cut = (page, x, y, width, height) => png(page, { clip: { x, y, width, height } });
/** Fingers on a pad: each from one place to another, x and y 0 to 1 from the left and the foot. They stay down. */
const WAYS = [[0.5, 0.5, 0.62, 0.42], [0.2, 0.66, 0.3, 0.72], [0.7, 0.86, 0.8, 0.8], [0.35, 0.2, 0.45, 0.12]];
const fingers = (host, n) => host.evaluate(async (h, ways) => {
  const s = h.shadowRoot.querySelector('[data-el="surface"]'), r = s.getBoundingClientRect(), send = (type, i, x, y) => s.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 90 + i, button: type === 'pointermove' ? -1 : 0, buttons: 1, clientX: r.x + r.width * x, clientY: r.y + r.height * (1 - y) }));
  ways.forEach(([x, y], i) => send('pointerdown', i, x, y));
  for (let k = 1; k <= 6; k++) { ways.forEach(([x, y, a, b], i) => send('pointermove', i, x + (a - x) * k / 6, y + (b - y) * k / 6)); await new Promise(requestAnimationFrame); }
}, WAYS.slice(0, n));
/** A pad of the page in a size of its own. */
const pad = async (name, which, mode, down, width = 330, height = 440, scale = 1.5) => {
  const page = await open(PAGE, 480, 900, { colorScheme: mode, deviceScaleFactor: scale });
  await page.addStyleTag({ content: `header{position:static!important}.row{display:block!important}.host{height:${height}px!important;width:${width}px!important;border-radius:0!important}` });
  const host = page.locator(`[data-look="${name}"][data-pad="${which}-pad"]`); await host.scrollIntoViewIfNeeded(); await page.waitForTimeout(150);
  if (down) await fingers(host, down);
  await page.waitForTimeout(200);
  const shot = await png(host); await page.context().close(); return shot;
};
const sheet = async (file, cells, { quality = 80, high = 440, columns = 0 } = {}) => {
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 })).newPage();
  await page.setContent(`<style>body{margin:0;display:inline-flex;gap:14px;padding:14px;background:#fff;font:14px system-ui;color:#171717}figure{margin:0}img{display:block;margin-top:6px;height:${high}px}${columns ? `body{display:inline-grid;grid-template-columns:repeat(${columns},max-content);gap:8px;font-size:12px}` : ''}</style>${cells.map(([text, src]) => `<figure>${text}<img src="${src}"></figure>`).join('')}`);
  await page.waitForTimeout(300); await page.locator('body').screenshot({ path: here(file), type: 'jpeg', quality }); await page.context().close();
};
/** The models, then both pads: at rest or under fingers, and one of them in the other mode. */
const beside = async (name, models, mode, other = mode === 'dark' ? 'light' : 'dark') => sheet(`${name}-beside-model.jpg`, [...models, ['touch pad', await pad(name, 'touch', mode)], ['two fingers', await pad(name, 'touch', mode, 2)], ['harmony pad, two fingers', await pad(name, 'harmony', mode, 2)], ['the other mode', await pad(name, 'harmony', other)]]);
/** Tiles of the board in one look. */
const tiles = async (name, mode, parts) => { const page = await open(`${BOARD}?theme=${name}&mode=${mode}`, 1440, 900), out = []; for (const part of parts) out.push([`this look: ${part}`, await png(page.locator(`#grid [data-cell="${part}"]`))]); await page.context().close(); return out; };

const jobs = {
  async esc() { const page = await open(`${APPS}esc/index.html`, 390, 844, { colorScheme: 'dark' }); await page.locator('button').first().click(); await page.waitForTimeout(900); await beside('esc', [['the app: its sliders and chips', await cut(page, 0, 170, 390, 440)]], 'dark'); },
  async wado() {
    const page = await open(`${APPS}wado-ryu/index.html`, 390, 844);
    await page.getByText('PT', { exact: true }).first().click(); await page.waitForTimeout(400); await page.getByText('Exam Syllabus').first().click(); await page.waitForTimeout(900);
    const belts = await page.locator('.beltbar').first().boundingBox();
    await beside('wado', [['the app: the belts of the grades', await cut(page, 10, belts.y - 8, 370, 330)], ...await tiles('wado', 'light', ['card'])], 'light');
  },
  async academy() {
    const page = await open(`${APPS}learning/kit/academy/viz-examples.html`, 1000, 900);
    await page.route('**/viz-examples.html', async r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: await (await r.fetch()).body() })); await page.reload();
    await page.addStyleTag({ url: `${APPS}learning/kit/shell.css` }); await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; }); await page.waitForTimeout(500); // the figures are a fragment: the site puts its style round them
    await page.addStyleTag({ content: 'svg:has(.viz-quad) :is(text, rect), svg:has(.viz-span) text { visibility: hidden; }' }); // its words are of an example: the picture is about the drawing
    const figure = mark => page.locator('svg:not(.viz-alt)').filter({ has: page.locator(mark) }).first();
    await beside('academy', [['the site: a scatter', await png(figure('.viz-quad'))], ['the site: spans', await png(figure('.viz-span'))]], 'light');
  },
  async rstr() {
    const page = await open(`${APPS}rstr/dist/index.html`, 390, 844, { colorScheme: 'dark' }), models = [];
    await page.getByText('Advanced').click(); await page.waitForTimeout(400);
    // the app makes a poster at each shuffle: it is asked until the graphic is the one of the model
    for (const [graphic, words] of [[/Graphic\s*Dots/, 'a dot screen'], [/Graphic\s*(Bars|Steps)/, 'bars']]) { for (let i = 0; i < 90 && !graphic.test(await page.locator('body').innerText()); i++) { await page.getByText('SHUFFLE').click(); await page.waitForTimeout(90); } await page.waitForTimeout(900); models.push([`the app: ${words}`, await cut(page, 70, 62, 250, 320)]); }
    await beside('rstr', models, 'light');
  },
  async portfolio() {
    await beside('portfolio', await tiles('portfolio', 'light', ['slider', 'row']), 'light');
  },
  async ram() {
    const page = await open(`${APPS}ram/www/index.html`);
    await page.getByText('PLAN TODAY').click(); await page.locator('.tile-main[aria-label^="work" i]').click(); await page.waitForTimeout(400);
    for (const word of ['Send the plan', 'Read the notes', 'Book the room']) { const empty = page.locator('#slot input[data-new]').first(); if (!await empty.count()) await page.locator('#slot .add').click(); await empty.click(); await page.keyboard.type(word); await page.keyboard.press('Enter'); await page.waitForTimeout(400); }
    await page.locator('#slot-done').click(); await page.waitForTimeout(400);
    await page.locator('nav button, [role=tab], .tab').filter({ hasText: /^today$/i }).first().click(); await page.waitForTimeout(500);
    await page.locator('.tile-name').first().click(); await page.waitForTimeout(500); await page.locator('#focus-items .frow').first().click(); await page.waitForTimeout(400);
    await sheet('ram-beside-model.jpg', [['the app: one slot, large', await cut(page, 0, 0, 390, 440)], ['harmony pad', await pad('ram', 'harmony', 'light')], ['two fingers', await pad('ram', 'harmony', 'light', 2)], ['the other mode', await pad('ram', 'harmony', 'dark', 2)], ['touch pad', await pad('ram', 'touch', 'light')]]);
  },
  async rlx() { await beside('rlx', await tiles('rlx', 'light', ['choice', 'pager']), 'light'); },
  async minimal() { await beside('minimal', await tiles('minimal', 'light', ['button', 'switch']), 'light'); },
  async fantasy() { await beside('fantasy', await tiles('fantasy', 'dark', ['field', 'row']), 'dark'); },
  async eightbit() { await beside('eightbit', await tiles('eightbit', 'light', ['sheet', 'row']), 'light'); },
  // four fingers that stay down, in all looks: is each name still read, and is the pad still there
  async fingers() {
    const cells = [], page = await open(PAGE, 480, 900, { deviceScaleFactor: 1 });
    await page.addStyleTag({ content: 'header{position:static!important}.row{display:block!important}.host{width:240px!important;height:290px!important;border-radius:0!important}' });
    for (const which of ['touch', 'harmony']) for (const name of await page.locator('[data-pad="touch-pad"]').evaluateAll(all => all.map(h => h.dataset.look))) {
      const host = page.locator(`[data-look="${name}"][data-pad="${which}-pad"]`); await host.scrollIntoViewIfNeeded(); await page.waitForTimeout(100);
      await fingers(host, 4); await page.waitForTimeout(150);
      cells.push([name, await png(host)]);
    }
    // seven in a row: first the 13 touch pads, then the 13 harmony pads
    await sheet('four-fingers.jpg', cells, { quality: 62, high: 290, columns: 7 });
  },
  async board() {
    const phone = await open(`${BOARD}?theme=wado&mode=dark`, 390, 844), desk = await open(`${BOARD}?theme=esc&mode=dark`, 1440, 900), all = await open(`${BOARD}?theme=ram&mode=light&part=harmony-pad`, 1440, 900);
    for (const p of [phone, desk]) { await p.locator('#instruments').evaluate(e => e.scrollIntoView()); await p.waitForTimeout(800); }
    await phone.locator('#played [data-cell="touch-pad"]').evaluate(e => e.scrollIntoView({ block: 'center' })); await phone.waitForTimeout(400);
    await sheet('board.jpg', [['on a phone', await png(phone)], ['on a wide screen', await png(desk)], ['one instrument in all looks', await png(all)]]);
  },
};
const only = process.env.ONLY?.split(',') ?? Object.keys(jobs);
for (const [i, r] of (await Promise.allSettled(only.map(n => jobs[n]()))).entries()) if (r.status === 'rejected') { console.log(only[i], String(r.reason).slice(0, 500)); process.exitCode = 1; }
await browser.close();
