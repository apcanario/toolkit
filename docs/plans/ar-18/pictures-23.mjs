#!/usr/bin/env node
// The pictures of AR-18.23 from cells-columns.html, in rcl by day and by night: node docs/plans/ar-18/pictures-23.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when a cell or the box does not open, when a value is not where it should be, when nobody sees what the title says, and when something is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; open: "row column", a cell that is pressed; type: what is typed there; key: pressed after it; step: "column wider", a sign that is pressed in the box; drag: [column, px], the bar is held; see: words that must stand there; wait: ms. */
async function piece({ ask = '', wide, high, open, type, key, step, drag, see, wait = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  await page.goto(`file://${HERE}cells-columns.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(100);
  if (open) {
    const [row, column] = open.split(' '), cell = page.locator(`[data-row="${row}"] [data-column="${column}"]`), field = cell.locator('[data-field] > *');
    await cell.click(); must(await field.count() === 1, `${name}: ${open} is not open`);
    if (type) await page.keyboard.type(type);
    if (key) await page.keyboard.press(key);
  }
  if (step) { const [column, value] = step.split(' '); await page.locator(`[data-line="${column}"] [value="${value}"]`).click(); await page.mouse.move(1, 1); }
  if (drag) { const r = await page.locator(`thead [data-column="${drag[0]}"] [data-bar]`).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + drag[1], y); must(await page.locator('[data-drags]').count() === 1, `${name}: nothing is held`); }
  await page.waitForTimeout(300 + wait);
  if (see) must(await page.getByText(see).filter({ visible: true }).count() > 0, `${name}: nobody sees "${see}"`);
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('.d-cols *, .d-amiss, .d-went, .page > .h, .btn, thead button')].filter(e => e.getClientRects().length && (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' || !e.closest('table') && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1))).map(e => e.textContent));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  if (/box=/.test(ask)) must(await page.evaluate(() => { const r = document.getElementById('host').shadowRoot.getElementById('columns').getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }), `${name}: the box is not whole`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more });
await Promise.all([
  sheet('phone-23', 800, [['Before: the table shows what the app chose, and nothing can be changed', at(390, 600, 'old=1')], ['After: a price is open in its place. The columns are those that this person chose', at(390, 600, 'cols=price:110,shelf,-what', { open: 'spelt price' })], ['The box of the columns: is it there, how wide, in which place', at(390, 600, 'box=1&cols=price:110,shelf,-what', { step: 'price later', see: 'Price is column 3 of 6' })], ['A price that is wrong is not taken, and the cell says why', at(390, 600, 'cols=price:110,shelf,-what', { open: 'oat price', type: 'cheap', key: 'Enter', see: 'Write the price as 5.40' })], ['It did not go through: what was typed is still there', at(390, 600, 'cols=price:110,shelf,-what', { open: 'plait price', type: '13.00', key: 'Enter', wait: 800, see: 'Not saved' })]]),
  sheet('desktop-23', 1500, [['Before, at 1440 px', at(1440, 560, 'old=1'), true], ['After, at 1440 px: Price stands beside the name, and one goes from price to price', at(1440, 560, 'cols=price:140,sold:120,what:420,shelf,day', { open: 'oat price', type: '5.20' }), true], ['At 1024 px: the box of the columns', at(1024, 600, 'box=1&cols=price:140,shelf,what,-sold', { step: 'price wider', see: 'Price is 164 px wide' })], ['At 1024 px, dense: a bar is held, and the column goes along', at(1024, 600, 'size=dense&cols=price:140,shelf', { drag: ['price', 60] })], ['At 1024 px, dense, with ticks: two are on their way, and one types on', at(1024, 600, 'size=dense&ticks=1&slow=1', { open: 'rye price', type: '5.60\n6.40\n5.1', see: 'Saving', wait: 300 })], ['At 1024 px, from right to left, with the colour taken out: one was not saved', at(1024, 600, 'dir=rtl&grey=1', { open: 'plait price', type: '13.00', key: 'Enter', wait: 800, see: 'Not saved' })]]),
]);
await browser.close();
