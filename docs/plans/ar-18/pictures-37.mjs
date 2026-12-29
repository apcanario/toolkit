#!/usr/bin/env node
// The pictures of AR-18.37 from main-lists.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-18/pictures-37.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the menu that was asked for is not open or goes out of the window, when the button is not equally far from both edges, when another number of things went over, and when a letter is smaller than 14 px.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; fresh: how many things went over just now. */
async function piece({ ask = '', wide, high, fresh = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}main-lists.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  await page.waitForTimeout(700);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0, texts = [...root.querySelectorAll('main *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())), box = root.querySelector('[popover]:popover-open')?.getBoundingClientRect(), one = root.querySelector('[data-el="button"]'), at = seen(one) && one.getBoundingClientRect(), wide = document.documentElement.clientWidth;
    return { box: box && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight, corner: !at || Math.abs((document.documentElement.dir === 'rtl' ? at.left : wide - at.right) - (innerHeight - at.bottom)) < 1, fresh: [...root.querySelectorAll('[data-new]')].filter(seen).length, small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); must(is.box === (/open=/.test(ask) ? true : undefined), `${name}: the box is not open, or goes out of the window`); must(is.corner, `${name}: the button is not equally far from both edges`); must(is.fresh === fresh, `${name}: ${is.fresh} went over, not ${fresh}`);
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
  sheet('phone-37', 800, [['Before, at 390 px: the button is at the end of the list', at(390, 720, 'old=1&only=orders')], ['After: it is always in reach', at(390, 720, 'only=orders')], ['On the way down its words go', at(390, 720, 'only=orders&down=200')], ['The menu, and the plus is a cross', at(390, 720, 'only=orders&open=1')], ['Before: a column of ticks, with no order', at(390, 720, 'old=1&only=columns')], ['After: two lists, two are ticked', at(390, 1160, 'only=columns')], ['They went over, and have the point', at(390, 1160, 'only=columns&lists=moved', { fresh: 2 })], ['A search that finds nothing', at(390, 1160, 'only=columns&lists=none')], ['From right to left', at(390, 1160, 'only=columns&dir=rtl&lists=moved', { fresh: 2 })]]),
  sheet('desktop-37', 1500, [['Before, at 1440 px', at(1440, 640, 'old=1&size=dense'), true], ['After, at 1440 px, for a mouse', at(1440, 640, 'size=dense&lists=moved', { fresh: 2 }), true], ['The menu, and nothing chosen yet', at(1440, 640, 'size=dense&open=1&lists=empty')], ['At 1024 px, for a finger', at(1024, 760, 'only=columns')]]),
  sheet('themes-37', 1500, [['The same page in esc, portfolio and grv: 1440 px', { ...at(1440, 640, 'size=dense&lists=moved', { fresh: 2 }), looks }, true], ['390 px, the button and its menu', { ...at(390, 720, 'only=orders&open=1'), looks }], ['390 px, the lists', { ...at(390, 1160, 'only=columns'), looks }]]),
]);
await browser.close();
