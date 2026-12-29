#!/usr/bin/env node
// The pictures of AR-18.46 from plan.html, in rcl by day and by night, and in esc, portfolio and grv: node docs/plans/ar-18/pictures-46.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the words under the first plan are not those that were asked for, when a day over a plan lies on another or goes out, and when a letter is smaller than 14 px.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; words: the days that stand under the first plan; keys: pressed one after the other, on the bar `on`; from: how far down the page is. */
async function piece({ ask = '', wide, high, words, on, keys = [], from = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}plan.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  if (from) await page.evaluate(y => scrollTo(0, y), from);
  if (on) await page.locator(`#january [data-key="${on}"]`).focus(); for (const key of keys) await page.keyboard.press(key);
  await page.waitForTimeout(400);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0 && !e.closest('[data-el="told"]'), texts = [...root.querySelectorAll('main *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
    const cut = [...root.querySelectorAll('[data-el="scale"]')].filter(seen).flatMap(part => { const box = part.getBoundingClientRect(), all = [...part.querySelectorAll('[data-el="tick"]')].filter(e => e.textContent).map(e => e.getBoundingClientRect()); return all.filter((r, i) => r.left < box.left - 1 || r.right > box.right + 1 || all.some((o, k) => k > i && r.left < o.right && o.left < r.right)); }).length;
    return { cut, words: root.querySelector('#january [data-el="when"]').textContent, small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); must(!is.cut, `${name}: ${is.cut} days are cut or lie on another`); if (words !== undefined) must(is.words === words, `${name}: "${is.words}", not "${words}"`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what]) => `<section><p>${words}</p><div>${(await Promise.all((what.looks ? what.looks.flatMap(l => ['light', 'dark'].map(mode => piece({ ...what, ask: `${what.ask}&look=${l}` }, mode))) : ['light', 'dark'].map(mode => piece(what, mode))))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px;${phone ? ' grid-template-columns: repeat(3, 1fr);' : ''} } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; grid-auto-flow: ${name.startsWith('themes') ? 'column; grid-template-rows: auto auto' : 'row'}; align-items: start; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), row = { from: 130 };
await Promise.all([
  sheet('phone-46', 2400, [['Before, at 390 px: the list alone', at(390, 900, 'old=1')], ['After: the bars, and what goes on now', at(390, 900, '', { words: 'January 8 – 13' })], ['A press took "Make 40 bowls" into the hand', at(390, 900, 'held=bowls', { words: 'January 8 – 13' })], ['By key: three days later, one day longer', at(390, 900, '', { on: 'bowls', keys: ['Enter', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'Shift+ArrowRight'], words: 'January 11 – 17' })], ['With no colour', at(390, 900, 'grey=1')], ['The same facts as a list', at(390, 900, 'open=1', { from: 560 })], ['A plan of a year, only to read', at(390, 700, '', { from: 830 })], ['No work yet', at(390, 700, 'none=1')], ['From right to left', at(390, 700, 'dir=rtl&held=fire', { ...row, words: 'January 14 – 15' })], ['At 320 px', at(320, 700, 'held=bowls', row)], ['Dense, for a mouse', at(390, 700, 'size=dense&held=bowls', row)], ['By key at the edge: the plan gets longer', at(390, 700, '', { ...row, on: 'boxes', keys: ['Enter', 'PageDown'], words: 'January 26 – 29' })]]),
  sheet('desktop-46', 3000, [['Before, at 1440 px', at(1440, 900, 'old=1&size=dense')], ['After, at 1440 px, for a mouse', at(1440, 900, 'size=dense', { words: 'January 8 – 13' })], ['One in the hand', at(1440, 900, 'size=dense&held=glaze', { words: 'January 16 – 21' })], ['With no colour, at 1024 px, for a finger', at(1024, 900, 'grey=1&held=bowls', { words: 'January 8 – 13' })]]),
  sheet('themes-46', 3000, [['esc, portfolio and grv: 1440 px, light and dark', { ...at(1440, 900, 'size=dense&at=fire'), looks: ['esc', 'portfolio', 'grv'] }], ['390 px, one in the hand', { ...at(390, 960, 'held=bowls'), looks: ['esc', 'portfolio', 'grv'] }]]),
]);
await browser.close();
