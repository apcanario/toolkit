#!/usr/bin/env node
// The pictures of AR-18.27 from people-notes.html, in rcl by day and by night: node docs/plans/ar-18/pictures-27.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when something goes to the side or is cut that must be whole, when a face has not what its title says, and when a button for words is not there.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; list: the box with all of them is open. */
async function piece({ ask = '', wide, high, list }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  await page.goto(`file://${HERE}people-notes.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready);
  if (list) await page.getByRole('button', { name: '+3, show all 6' }).click();
  await page.waitForTimeout(300);
  const is = await page.evaluate(() => { const all = s => [...document.getElementById('host').shadowRoot.querySelectorAll(s)].filter(e => e.checkVisibility()); return { faces: all('.d-human[data-is="picture"]').length, shows: all('.d-unfold').length, out: all('[data-el]').filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth; }).map(e => e.dataset.el), fits: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1 }; });
  must(!is.out.length, `${name}: out of the window: ${is.out.join(', ')}`); must(is.fits, `${name}: the window is too small for all of it`);
  if (!/old/.test(ask)) { must((is.faces > 0) === !/none/.test(ask), `${name}: ${is.faces} pictures`); must(is.shows === 3 || wide > 1100 && is.shows > 0, `${name}: ${is.shows} buttons for words`); }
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
  sheet('phone-27', 800, [['Before, at 390 px: names in a row, and all of the note', at(390, 930, 'old=1')], ['After', at(390, 880)], ['No picture came: letters stand in its place', at(390, 880, 'none=1')], ['+3 opens all six with their names', at(390, 880, '', { list: true })], ['All of the words, after a press', at(390, 1200, 'open=1')], ['With the colour taken out', at(390, 880, 'grey=1')]]),
  sheet('desktop-27', 1500, [['Before, at 1440 px', at(1440, 560, 'old=1'), true], ['After, at 1440 px', at(1440, 560), true], ['At 1024 px', at(1024, 560)], ['At 1024 px, dense, with no picture', at(1024, 480, 'size=dense&none=1')], ['At 1024 px, from right to left', at(1024, 560, 'dir=rtl', { list: true })]]),
]);
await browser.close();
