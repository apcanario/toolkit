#!/usr/bin/env node
// The pictures of AR-18.28 from messages.html, in rcl by day and by night: node docs/plans/ar-18/pictures-28.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when something goes to the side, when the window is too low, or when a message or the strip is not what the title says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; shut: the first two messages are closed. */
async function piece({ ask = '', wide, high, shut }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  await page.goto(`file://${HERE}messages.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready);
  if (shut) for (const title of ['Order 1042 is not saved', 'The price of flour has changed']) await page.getByRole('button', { name: `Close ${title}` }).click();
  await page.mouse.move(0, high - 1); await page.waitForTimeout(/vain/.test(ask) ? 1100 : 300);
  const is = await page.evaluate(() => { const all = s => [...document.getElementById('host').shadowRoot.querySelectorAll(s)].filter(e => e.checkVisibility()); return { strip: all('#strip [data-kind]').map(e => e.dataset.kind).join(), there: all('.list [data-kind]').length, again: all('[data-el="again"]').length, out: all('[data-el]').filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth; }).map(e => e.dataset.el), fits: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1 }; });
  must(!is.out.length, `${name}: out of the window: ${is.out.join(', ')}`); must(is.fits, `${name}: the window is too small for all of it`);
  if (!/old/.test(ask)) { const kind = /say=(\w+)/.exec(ask)?.[1] ?? 'fault'; must(is.strip === (kind === 'none' ? '' : kind), `${name}: the strip says "${is.strip}"`); must(is.there === (shut ? 2 : 4), `${name}: ${is.there} messages`); must(is.again === (/vain/.test(ask) ? 2 : 0), `${name}: ${is.again} tries in vain`); }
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
  sheet('phone-28', 800, [['Before, at 390 px: a message with no button, and no word over the app', at(390, 720, 'old=1')], ['After: the network is gone, and an order is not saved', at(390, 1070)], ['A second try did not work either', at(390, 1090, 'vain=1')], ['The network is back, and two messages are closed', at(390, 860, 'say=success', { shut: true })], ['News over the app', at(390, 1070, 'say=info')], ['With the colour taken out', at(390, 1070, 'grey=1')]]),
  sheet('desktop-28', 1500, [['Before, at 1440 px', at(1440, 480, 'old=1'), true], ['After, at 1440 px', at(1440, 700), true], ['At 1024 px: a warning for all', at(1024, 700, 'say=warning')], ['At 1024 px, dense, after a second try', at(1024, 600, 'size=dense&vain=1')], ['At 1024 px, dense: the network is back', at(1024, 520, 'size=dense&say=success', { shut: true })], ['At 1024 px, from right to left', at(1024, 700, 'dir=rtl')]]),
]);
await browser.close();
