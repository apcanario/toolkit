#!/usr/bin/env node
// The pictures of AR-18.26 from order-count.html, in rcl by day and by night: node docs/plans/ar-18/pictures-26.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when something is cut or goes to the side, and when the words that a title speaks of were not said.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; take: this row by its handle; keys: pressed after it; drag: px; see: the words that were said then. */
async function piece({ ask = '', wide, high, take, keys = [], drag, see }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  await page.goto(`file://${HERE}order-count.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200);
  if (take) {
    const handle = page.getByRole('button', { name: `Move ${take}`, exact: true });
    if (drag) { const b = await handle.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y + drag, { steps: 8 }); }
    else { await handle.focus(); for (const key of ['Enter', ...keys]) await page.keyboard.press(key); }
  }
  await page.waitForTimeout(200);
  if (see) must(await page.locator('#said').textContent() === see, `${name}: nothing said "${see}"`);
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('[data-el]')].filter(e => e.checkVisibility({ visibilityProperty: true }) && !['told', 'words'].includes(e.dataset.el) && !(e.dataset.el === 'name' && e.closest('[data-el="mark"]'))).filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' && !e.matches('input, [data-el="mark"], [data-el="thing"]'); }).map(e => `${e.dataset.el} ${e.textContent.slice(0, 30)}`));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1), `${name}: the window is too small for all of it`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px; } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more });
await Promise.all([
  sheet('phone-26', 800, [['Before, at 390 px: one press for each place, and no number', at(390, 640, 'old=1')], ['After', at(390, 780)], ['A drag: the row goes with the finger, the others step aside', at(390, 780, '', { take: 'Load the van', drag: -76, see: 'Place 2 of 6' })],
    ['By key, or by press on the two buttons', at(390, 780, '', { take: 'Heat the oven', keys: ['ArrowDown', 'ArrowDown'], see: 'Place 4 of 6' })], ['It is down', at(390, 780, '', { take: 'Heat the oven', keys: ['End', 'Enter'], see: 'Heat the oven is at place 6 of 6 now, it was at 2' })], ['With the colour taken out', at(390, 780, 'grey=1', { take: 'Fold the boxes', see: 'Fold the boxes is in your hand, place 3 of 6' })]]),
  sheet('desktop-26', 1500, [['Before, at 1440 px', at(1440, 600, 'old=1'), true], ['After, at 1440 px', at(1440, 700, '', { take: 'Load the van', drag: -76, see: 'Place 2 of 6' }), true], ['At 1024 px', at(1024, 700), true], ['At 1024 px, dense', at(1024, 560, 'size=dense', { take: 'Heat the oven', keys: ['ArrowDown'], see: 'Place 3 of 6' }), true], ['At 1024 px, from right to left', at(1024, 700, 'dir=rtl', { take: 'Heat the oven' }), true]]),
]);
await browser.close();
