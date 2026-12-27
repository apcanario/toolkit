#!/usr/bin/env node
// The pictures of AR-18.1 from desk.html, in rcl by day and by night: node docs/plans/ar-18/pictures.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const quiet = page => page.waitForTimeout(700); // the box fades in for 240 ms, and a tooltip waits half a second
const DO = {
  box: async page => { await page.locator('#info').click(); await quiet(page); },
  tooltip: async page => { await page.locator('#tip').hover(); await page.waitForTimeout(900); },
  menu: async (page, dir) => { await page.locator('#act').click(); await page.keyboard.press('s'); await page.keyboard.press(dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'); await quiet(page); },
};
/** Some pages beside each other, as one picture. */
async function beside(name, shots) {
  const page = await browser.newPage({ viewport: { width: shots.reduce((sum, s) => sum + s.w + 16, 16), height: 100 } });
  await page.setContent(`<!doctype html><body style="margin:0;padding:16px;display:flex;gap:16px;align-items:start;width:max-content;background:#777">${shots.map(s => `<img style="width:${s.w}px;display:block" src="data:image/png;base64,${s.png.toString('base64')}">`).join('')}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 82 });
  await page.close();
}
const shot = async (w, h, size, mode, what, dir = 'ltr') => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 });
  await page.goto(`file://${HERE}desk.html?size=${size}&mode=${mode}&dir=${dir}`); await page.evaluate(() => document.fonts.ready);
  await DO[what]?.(page, dir);
  const png = await page.screenshot(); await page.close();
  return { png, w };
};
const all = (list) => Promise.all(list.map(a => shot(...a)));
await beside('sizes-390', await all(['light', 'dark'].flatMap(mode => ['finger', 'dense'].map(size => [390, 800, size, mode]))));
for (const mode of ['light', 'dark']) await beside(`sizes-1280-${mode}`, await all(['finger', 'dense'].map(size => [1280, 800, size, mode])));
for (const what of ['box', 'tooltip', 'menu']) {
  await beside(`${what}-390`, await all(['light', 'dark'].map(mode => [390, 560, 'finger', mode, what])));
  await beside(`${what}-1280`, await all(['light', 'dark'].map(mode => [1280, 520, 'dense', mode, what])));
}
await beside('menu-rtl', await all([[390, 560, 'finger', 'light', 'menu', 'rtl'], [800, 520, 'dense', 'light', 'menu', 'rtl']]));

/** What the clip or the edge of the table cuts: each heading, control, cell and open box that is seen must stand whole in both. */
const cuts = (page, clip) => page.evaluate(({ x, y, width, height }) => {
  const root = document.getElementById('host').shadowRoot, table = root.querySelector('.p-table').getBoundingClientRect();
  const inside = (e, b) => e.left >= b.left - .5 && e.top >= b.top - .5 && e.right <= b.right + .5 && e.bottom <= b.bottom + .5, all = { left: x, top: y, right: x + width, bottom: y + height };
  return [...root.querySelectorAll('h1, h2, p, button, input, th, td, .p-table, [popover]')].filter(e => e.checkVisibility() && !e.closest('.p-clear'))
    .filter(e => { const box = e.getBoundingClientRect(); return !inside(box, all) || e.closest('.p-grid') && !inside(box, table); })
    .map(e => `${e.localName} "${e.textContent.trim().slice(0, 24)}"`);
}, clip);
/** All on one picture for a phone, 800 px wide. The list has its first four rows, so that the page is whole; a box hangs on the row of buttons alone. 16 px around each piece. */
const piece = async (size, mode, what) => {
  const page = await browser.newPage({ viewport: { width: 560, height: 800 }, deviceScaleFactor: 2 });
  await page.goto(`file://${HERE}desk.html?size=${size}&mode=${mode}`); await page.evaluate(() => document.fonts.ready);
  await page.evaluate(what => {
    const root = document.getElementById('host').shadowRoot, style = document.createElement('style');
    style.textContent = `.page { padding: 16px; } tbody tr:nth-child(n + 5) { display: none; } ${what ? 'header, .find, .sheet-of { display: none !important; }' : ''}`;
    root.append(style);
    const sheet = root.querySelector('.sheet-of'); sheet.style.height = `${root.querySelector('.p-grid').offsetHeight + sheet.offsetHeight - sheet.clientHeight}px`;
  }, what);
  await DO[what]?.(page);
  const clip = await page.evaluate(what => {
    const root = document.getElementById('host').shadowRoot, seen = [...root.querySelectorAll(what ? '.tools > button, [popover]' : 'header, .tools, .sheet-of')].filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect());
    const x = Math.min(...seen.map(b => b.left)) - 16, y = Math.min(...seen.map(b => b.top)) - 16;
    return { x, y, width: Math.max(...seen.map(b => b.right)) + 16 - x, height: Math.max(...seen.map(b => b.bottom)) + 16 - y };
  }, what);
  const cut = await cuts(page, clip);
  if (cut.length) throw new Error(`phone.jpg, ${size}, ${mode}, ${what || 'page'}: not whole: ${cut.join(', ')}`);
  const png = await page.screenshot({ clip }); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
};
const MODES = ['light', 'dark'], pair = what => MODES.map(mode => ['finger', mode, what]);
const rows = [
  ['A page for a finger', pair('')],
  ['The same page, dense', MODES.map(mode => ['dense', mode, ''])],
  ['The hanging box', pair('box')],
  ['The tooltip', pair('tooltip')],
  ['The menu, with its second level open', pair('menu')],
];
const sheet = await browser.newPage({ viewport: { width: 800, height: 100 } });
await sheet.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 27px/1 sans-serif; color: #fff; } p { margin: 20px 0 12px; } p:first-child { margin-top: 0; } div { display: grid; gap: 12px; } img { display: block; width: 100%; }</style>${(await Promise.all(rows.map(async ([words, list]) => `<p>${words}</p><div>${(await Promise.all(list.map(a => piece(...a)))).join('')}</div>`))).join('')}`);
await sheet.screenshot({ fullPage: true, path: `${to}/phone.jpg`, type: 'jpeg', quality: 86 });
await browser.close();
