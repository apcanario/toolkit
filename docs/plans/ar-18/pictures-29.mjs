#!/usr/bin/env node
// The pictures of AR-18.29 from notes-grey.html, in rcl by day and by night: node docs/plans/ar-18/pictures-29.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when something goes out of the window, when the line under the list stands at another place with the grey forms than with the orders, and when an Undo that must be there is not.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); }, under = {};
/** ask: the address; high: the window; undo: how many ways back one sees. */
async function piece({ ask = '', wide, high, undo = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}notes-grey.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready);
  if (!/stay/.test(ask)) await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  await page.waitForTimeout(1300);
  const is = await page.evaluate(() => { const root = document.getElementById('host').shadowRoot, all = s => [...root.querySelectorAll(s)].filter(e => e.checkVisibility()); return { undo: all('[data-el="action"]').length, van: Math.round(root.querySelector('.under').getBoundingClientRect().top), out: all('[data-el]').filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth; }).map(e => e.dataset.el), fits: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1 }; });
  must(!is.out.length, `${name}: out of the window: ${is.out.join(', ')}`); must(is.fits, `${name}: the window is too small for all of it`); must(is.undo === undo, `${name}: ${is.undo} ways back, not ${undo}`);
  if (/^(stay=1|off=0)$/.test(ask)) { const key = `${wide}`; must((under[key] ??= is.van) === is.van, `${name}: the line under the list is at ${is.van}, and at ${under[key]} in the other picture`); }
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
const at = (wide, high, ask, undo = 0) => ({ wide, high, ask, undo });
await Promise.all([
  sheet('phone-29', 800, [['Before, at 390 px: a line of words, and the page jumps when the orders come', at(390, 844, 'old=1&stay=1')], ['After: their place is taken. With less motion the red piece stands still', at(390, 844, 'stay=1')], ['The orders are there, and nothing moved', at(390, 844, 'off=0')], ['Before: three were taken off, and one Undo is left', at(390, 844, 'old=1&off=3', 1)], ['After: each has its own Undo', at(390, 844, 'off=3', 3)], ['Five were taken off: the older ones are under one button', at(390, 844, 'off=5', 3)], ['All of them open', at(390, 844, 'off=5&all=1', 5)], ['The orders did not come', at(390, 500, 'fail=1')], ['With the colour taken out', at(390, 844, 'off=3&grey=1', 3)]]),
  sheet('desktop-29', 1500, [['Before, at 1440 px: three were taken off, and one Undo is left', at(1440, 760, 'old=1&off=3', 1), true], ['After, at 1440 px: each has its own', at(1440, 760, 'off=3', 3), true], ['At 1440 px, while the orders are on their way', at(1440, 760, 'stay=1'), true], ['At 1024 px, five taken off', at(1024, 760, 'off=5', 3)], ['At 1024 px, dense, all of them open', at(1024, 600, 'size=dense&off=5&all=1', 5)], ['At 1024 px, dense, on their way', at(1024, 600, 'size=dense&stay=1')], ['At 1024 px, from right to left', at(1024, 760, 'dir=rtl&off=3', 3)]]),
]);
await browser.close();
