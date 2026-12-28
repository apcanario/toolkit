#!/usr/bin/env node
// The pictures of AR-18.32 from levels-products.html, in rcl by day and by night: node docs/plans/ar-18/pictures-32.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when something goes out of the window, when the page scrolls, when a letter is smaller than 14 px, and when the wrong number of levels or products stands there.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; levels, products: how many stand there. */
async function piece({ ask = '', wide, high, levels = 0, products = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.mouse.move(wide - 2, high - 2); // over nothing
  await page.goto(`file://${HERE}levels-products.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  await page.waitForTimeout(700);
  const is = await page.evaluate(() => { const root = document.getElementById('host').shadowRoot, all = s => [...root.querySelectorAll(s)].filter(e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })), said = all('*').filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && !e.matches('style, option')); return { small: said.filter(e => parseFloat(getComputedStyle(e).fontSize) < 14).map(e => e.textContent), levels: all('.d-tier').length, products: all('.d-ware').length, out: all('[data-el]:not(.d-tread-in, .d-skip)').filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth || b.bottom > innerHeight; }).map(e => e.dataset.el), fits: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1 }; });
  must(!is.small.length, `${name}: smaller than 14 px: ${is.small.join(', ')}`); must(!is.out.length, `${name}: out of the window: ${is.out.join(', ')}`); must(is.fits, `${name}: the window is too small for all of it`); must(is.levels === levels, `${name}: ${is.levels} levels, not ${levels}`); must(is.products === products, `${name}: ${is.products} products, not ${products}`);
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
const at = (wide, high, ask, levels, products) => ({ wide, high, ask, levels, products });
await Promise.all([
  sheet('phone-32', 800, [['Before, at 390 px: three selects, and a line of links to the other products', at(390, 680, 'old=1')], ['After: one field, and nine squares beside the name', at(390, 600, '')], ['The street. One level at a time, with the way back over it', at(390, 760, 'open=1', 1)], ['The first level, when nothing is chosen', at(390, 640, 'none=1&open=1', 1)], ['A level that is on its way', at(390, 600, 'far=1')], ['Saved with no street', at(390, 600, 'wrong=1')], ['The other products', at(390, 600, 'menu=1', 0, 4)], ['All of them', at(390, 700, 'menu=1&all=1', 0, 7)], ['At 320 px', at(320, 760, 'open=1', 1)], ['With the colour taken out', at(390, 760, 'open=1&grey=1', 1)]]),
  sheet('desktop-32', 1500, [['Before, at 1440 px', at(1440, 620, 'old=1'), true], ['After, at 1440 px: the way is one dark track, and the end has the red bar', at(1440, 700, 'open=1', 3), true], ['At 1440 px: the products', at(1440, 520, 'menu=1', 0, 4), true], ['At 1440 px, dense', at(1440, 520, 'size=dense&open=1', 3), true], ['At 1024 px, for a finger', at(1024, 700, 'open=1', 3)], ['At 1024 px, all products', at(1024, 520, 'menu=1&all=1', 0, 7)], ['At 1024 px, dense, the products', at(1024, 420, 'size=dense&menu=1', 0, 4)], ['At 1024 px, Lisbon is on its way', at(1024, 700, 'far=1', 3)], ['At 1024 px, from right to left', at(1024, 700, 'dir=rtl&open=1', 3)], ['At 1024 px, saved with no street', at(1024, 520, 'wrong=1')]]),
]);
await browser.close();
