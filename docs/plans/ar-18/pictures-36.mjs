#!/usr/bin/env node
// The pictures of AR-18.36 from mark-notes.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-18/pictures-36.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the box that was asked for is not open or goes out of the window, when another number of new notes is in view, and when a letter is smaller than 14 px.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; fresh: how many new notes one sees; press: buttons to press before, by their words. */
async function piece({ ask = '', wide, high, fresh, press = [] }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}mark-notes.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  for (const words of press) { await page.getByRole('button', { name: words }).first().click(); await page.waitForTimeout(100); }
  await page.waitForTimeout(700);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0, texts = [...root.querySelectorAll('main *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())), box = root.querySelector('[data-el="box"]:popover-open')?.getBoundingClientRect();
    return { box: box && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight, fresh: [...root.querySelectorAll('[data-el="fresh"]')].filter(seen).length, small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); must(is.box === (/open=/.test(ask) ? true : undefined), `${name}: the box is not open, or goes out of the window`); if (fresh !== undefined) must(is.fresh === fresh, `${name}: ${is.fresh} new notes, not ${fresh}`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all((what.looks ? what.looks.map(l => piece({ ...what, ask: `${what.ask}&look=${l}` }, 'light')) : ['light', 'dark'].map(mode => piece(what, mode))))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px; } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'];
await Promise.all([
  sheet('phone-36', 800, [['Before, at 390 px: nobody sees who wrote the two lines, and a note that went away is gone', at(390, 760, 'old=1')], ['After: the strip and the M say that a machine did it', at(390, 760, '')], ['A press says from what it was made', at(390, 640, 'open=week')], ['One value', at(390, 760, 'open=sales')], ['The old notes: two are new', at(390, 560, 'open=notes', { fresh: 2 })], ['Many of them: the list scrolls, the heading and the last link stay', at(390, 560, 'open=notes&notes=many')], ['None yet', at(390, 340, 'open=notes&notes=none', { fresh: 0 })], ['What a note over the page says is kept: three are new', at(390, 760, '', { press: ['Take rye bread off'] })], ['From right to left', at(390, 560, 'dir=rtl&open=notes', { fresh: 2 })], ['The mark from right to left', at(390, 640, 'dir=rtl&open=week')]]),
  sheet('desktop-36', 1500, [['Before, at 1440 px', at(1440, 420, 'old=1&size=dense'), true], ['After, at 1440 px, for a mouse', at(1440, 460, 'size=dense&open=notes', { fresh: 2 }), true], ['The mark is open', at(1440, 460, 'size=dense&open=week')], ['At 1024 px, for a finger', at(1024, 620, 'open=notes', { fresh: 2 })]]),
  sheet('themes-36', 1500, [['The same page in esc, portfolio and grv: 1440 px', { ...at(1440, 460, 'size=dense&open=notes', { fresh: 2 }), looks }, true], ['390 px, the notes', { ...at(390, 600, 'open=notes', { fresh: 2 }), looks }], ['390 px, the mark', { ...at(390, 640, 'open=week'), looks }]]),
]);
await browser.close();
