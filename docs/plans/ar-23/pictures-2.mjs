#!/usr/bin/env node
// The pictures of AR-23.2 from file-upload.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-23/pictures-2.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the tiles of one row are not of one height, when the four files do not stand as was asked for, and when the air round the file that fills the place is not the same.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; over: a file is held over the place of this id; clip: the id of the part that is shown alone; focus: the name of what has the focus. */
async function piece({ ask = '', wide, high, over, clip, focus }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`; let wrong = ''; page.setDefaultTimeout(15000);
  page.on('pageerror', e => { wrong ||= String(e); });
  await page.goto(`file://${HERE}file-upload.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  if (over) await page.evaluate(id => { const root = document.getElementById('host').shadowRoot, data = new DataTransfer(); data.items.add(new File(['x'], 'x.png')); root.getElementById(`${id}-file`).dispatchEvent(new DragEvent('dragenter', { bubbles: true, composed: true, dataTransfer: data })); }, over);
  if (focus) { await page.keyboard.press('Tab'); await page.getByRole('link', { name: focus }).focus(); }
  await page.waitForTimeout(450); must(!wrong, `${name}: ${wrong}`);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, box = e => e.getBoundingClientRect(), tiles = [...root.querySelectorAll('.tiles [data-part="file-preview"]')].filter(e => e.getClientRects().length), rows = Map.groupBy(tiles, e => Math.round(box(e).top)), view = root.querySelector('#cover [data-el="view"]'), area = root.querySelector('#cover [data-el="area"]');
    const v = view?.getClientRects().length && box(view), a = box(area); return { fits: document.documentElement.scrollWidth <= innerWidth, states: tiles.map(e => e.dataset.is).join(' '), even: [...rows.values()].every(row => new Set(row.map(e => Math.round(box(e.querySelector('[data-el="view"]')).height))).size === 1), air: v ? [v.x - a.x, v.y - a.y, a.right - v.right].map(Math.round) : [] };
  });
  must(is.fits, `${name}: the page is wider than the window`); if (is.states) must(is.states === 'picture picture none broken', `${name}: the files are ${is.states}`); must(is.even, `${name}: tiles of one row have different heights`); must(new Set(is.air).size < 2, `${name}: the air round the file is ${is.air}`);
  const png = await (clip ? page.locator(`#${clip}`).screenshot() : page.screenshot({ fullPage: true })); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what]) => `<section><p>${words}</p><div>${(await Promise.all(what.looks ? what.looks.flatMap(l => (what.modes ?? ['light']).map(mode => piece({ ...what, ask: `${what.ask}&look=${l}` }, mode))) : ['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px;${phone ? ' grid-template-columns: repeat(3, 1fr); align-items: start;' : ''} } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'];
await Promise.all([
  sheet('phone-2', 2400, [['Before, at 390 px: a list, and an upload with rows', at(390, 900, 'old=1&with=60')], ['After: tiles, one file that fills its place, a button that saves, a ring', at(390, 900, 'with=60')], ['Nothing is there yet', at(390, 900, '')],
    ['It did not arrive', at(390, 900, 'with=failed', { clip: 'cover' })], ['Another file is over it', at(390, 900, 'with=100', { clip: 'cover', over: 'cover' })], ['Dense, for a mouse', at(390, 900, 'size=dense&with=60', { clip: 'bills' })]]),
  sheet('desktop-2', 1500, [['Before, at 1440 px', at(1440, 700, 'old=1&size=dense&with=60')], ['After, at 1440 px, for a mouse, and the focus on a tile', at(1440, 700, 'size=dense&with=60', { focus: 'offer.pdf' })], ['At 1024 px, for a finger', at(1024, 700, 'with=60')], ['At 1024 px, from right to left', at(1024, 700, 'dir=rtl&with=30')]]),
  sheet('themes-2', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 700, 'size=dense&with=60'), looks }], ['390 px, light', { ...at(390, 900, 'with=60'), looks }], ['390 px, dark', { ...at(390, 900, 'with=failed'), looks, modes: ['dark'] }]]),
]);
await browser.close();
