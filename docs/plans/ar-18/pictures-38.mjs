#!/usr/bin/env node
// The pictures of AR-18.38 from paint-stars.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-18/pictures-38.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the box that was asked for is not open or goes out of the window, when the field has another colour or another number of stars is full, and when a letter is smaller than 14 px.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; code: what the field has; stars: how many are given; keys: pressed one after the other, from the element `on`; hand: the element under the mouse; from: how far down the page is. */
async function piece({ ask = '', wide, high, code, stars, on, keys = [], hand, from = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 && !hand ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}paint-stars.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  if (from) await page.evaluate(y => scrollTo(0, y), from);
  if (on) await page.locator(on).focus(); for (const key of keys) await page.keyboard.press(key);
  if (hand) await page.locator(hand).hover();
  await page.waitForTimeout(500);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0 && !e.closest('[data-part="stars"] [data-el="words"]'), texts = [...root.querySelectorAll('main *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())), box = root.querySelector('[data-el="box"]:popover-open')?.getBoundingClientRect();
    return { box: box && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight, code: root.getElementById('paint').value, stars: +(root.querySelector('[name="rye"]:checked')?.value ?? 0), small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); must(is.box === (/open=/.test(ask) ? true : undefined), `${name}: the box is not open, or goes out of the window`); if (code) must(is.code === code, `${name}: ${is.code}, not ${code}`); if (stars !== undefined) must(is.stars === stars, `${name}: ${is.stars} stars, not ${stars}`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all((what.looks ? what.looks.flatMap(l => (what.modes ?? ['light']).map(mode => piece({ ...what, ask: `${what.ask}&look=${l}` }, mode))) : ['light', 'dark'].map(mode => piece(what, mode))))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px; } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], area = '[data-el="area"]';
await Promise.all([
  sheet('phone-38', 800, [['Before, at 390 px: the box of the browser, and a list of numbers', at(390, 900, 'old=1')], ['After: the colour with its code, and stars', at(390, 960, '', { code: '#2f6f8f', stars: 4 })], ['The box: how strong and how light, the hue, the colours of the shop', at(390, 720, 'open=1')], ['By key alone: the area has the focus', at(390, 720, 'open=1&paint=%23c8452d', { on: area, keys: ['ArrowRight', 'ArrowUp'], code: '#c9452c' })], ['Typed: "teal"', at(390, 320, 'paint=teal', { code: '#008080' })], ['Typed: "bluish", which is no colour', at(390, 340, 'paint=bluish')], ['No colour, and it may be so', at(390, 320, 'paint=')], ['No stars yet', at(390, 420, 'stars=0', { from: 530, stars: 0 })], ['A hand on the third star', at(390, 420, 'stars=0', { from: 530, hand: '[value="3"]' })], ['By key: the arrow gives one more', at(390, 420, '', { from: 530, on: '[value="4"]', keys: ['ArrowRight'], stars: 5 })], ['From right to left', at(390, 960, 'dir=rtl')], ['The box from right to left', at(390, 720, 'dir=rtl&open=1')]]),
  sheet('desktop-38', 1500, [['Before, at 1440 px', at(1440, 460, 'old=1&size=dense'), true], ['After, at 1440 px, for a mouse', at(1440, 540, 'size=dense&open=1', { stars: 4 }), true], ['At 1024 px, for a finger', at(1024, 720, 'open=1&paint=%23e0a526')], ['The same, closed', at(1024, 720, '')]]),
  sheet('themes-38', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 540, 'size=dense&open=1'), looks }, true], ['1024 px, dark', { ...at(1024, 720, ''), looks, modes: ['dark'] }], ['390 px, light', { ...at(390, 960, ''), looks }], ['390 px, the box, dark', { ...at(390, 720, 'open=1'), looks, modes: ['dark'] }]]),
]);
await browser.close();
