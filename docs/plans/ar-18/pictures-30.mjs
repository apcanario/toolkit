#!/usr/bin/env node
// The pictures of AR-18.30 from no-page-space.html, in rcl by day and by night: node docs/plans/ar-18/pictures-30.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when something goes out of the window, when the page has not the sign of its kind, and when a used space has a line that its number does not say.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); }, WANT = 'good near full over good near full good none';
/** ask: the address; high: the window. */
async function piece({ ask, wide, high }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}no-page-space.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(/vain/.test(ask) ? 1200 : 300);
  const is = await page.evaluate(() => { const all = s => [...document.getElementById('host').shadowRoot.querySelectorAll(s)].filter(e => e.checkVisibility()); return { kind: all('.d-halt').map(e => e.dataset.kind).join(), vain: all('[data-el="again"]').length, stands: all('.d-store').map(e => e.dataset.is).join(' '), out: all('[data-el]').filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth; }).map(e => e.dataset.el), fits: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1 }; });
  must(!is.out.length, `${name}: out of the window: ${is.out.join(', ')}`); must(is.fits, `${name}: the window is too small for all of it`);
  if (!/old/.test(ask)) { const at = /at=(\w+)/.exec(ask)[1]; must(is.kind === (at === 'space' ? '' : at), `${name}: the page is "${is.kind}"`); must(is.stands === (at === 'space' ? WANT : ''), `${name}: it stands as ${is.stands}`); must(is.vain === +/vain/.test(ask), `${name}: the words of a try in vain`); }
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
const at = (wide, high, ask) => ({ wide, high, ask });
await Promise.all([
  sheet('phone-30', 800, [['Before, at 390 px: a number in the place of a page', at(390, 500, 'at=missing&old=1')], ['After: not found', at(390, 520, 'at=missing')], ['No right to see it', at(390, 620, 'at=closed')], ['A fault, after a second try that was in vain', at(390, 640, 'at=fault&vain=1')], ['Before: the used space was a list of numbers', at(390, 560, 'at=space&old=1')], ['After: how much there is, and when it gets tight', at(390, 1120, 'at=space')], ['With the colour taken out', at(390, 1120, 'at=space&grey=1')]]),
  sheet('desktop-30', 1500, [['Before, at 1440 px: a number in the place of a page', at(1440, 440, 'at=missing&old=1'), true], ['After, at 1440 px: not found', at(1440, 440, 'at=missing'), true], ['At 1440 px: no right to see it', at(1440, 560, 'at=closed'), true], ['At 1440 px: a fault', at(1440, 560, 'at=fault'), true], ['Before, at 1440 px: the used space', at(1440, 480, 'at=space&old=1'), true], ['After, at 1440 px: the used space', at(1440, 760, 'at=space'), true], ['At 1024 px, dense: a fault, after a try in vain', at(1024, 440, 'at=fault&size=dense&vain=1')], ['At 1024 px, dense: the used space', at(1024, 660, 'at=space&size=dense')], ['At 1024 px, from right to left', at(1024, 760, 'at=space&dir=rtl')], ['At 1024 px, with the colour taken out: no right, from right to left', at(1024, 520, 'at=closed&grey=1&dir=rtl')]]),
]);
await browser.close();
