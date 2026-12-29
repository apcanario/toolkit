#!/usr/bin/env node
// The pictures of AR-18.42 from phone-code.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-18/pictures-42.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when a letter is smaller than 14 px, when a square of a code is no whole number of pixels, and when the words in the place of the second code are not those that were asked for.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; words: what stands in the place of the code of the order, '' for a code; press: the button for a new one, and `after`: ms until the picture; from: how far down the page is. */
async function piece({ ask = '', wide, high, words = '', press, after = 0, on, from = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}phone-code.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.waitForSelector('#host[data-ready]', { state: 'attached' }); await page.evaluate(() => document.fonts.ready);
  if (from) await page.evaluate(id => document.getElementById('host').shadowRoot.getElementById(id).scrollIntoView(), from); if (from) await page.evaluate(() => scrollBy(0, -16));
  if (on) await page.locator(on).focus(); if (press) await page.keyboard.press('Enter'); await page.waitForTimeout(after + 300);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0, texts = [...root.querySelectorAll('main *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
    const parts = [...root.querySelectorAll('[data-part="qr-code"]')].filter(seen), broken = parts.map(e => e.querySelector('svg')).filter(seen).map(e => e.getBoundingClientRect().width / +e.getAttribute('viewBox').split(' ')[2]).filter(n => n % 1 || n < 3);
    return { broken, words: [...root.querySelectorAll('#order [data-el="said"] > p')].filter(seen).map(e => e.textContent).join(), small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); must(!is.broken.length, `${name}: a square of ${is.broken[0]} px`); must(is.words === words, `${name}: "${is.words}", not "${words}"`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what]) => `<section><p>${words}</p><div>${(await Promise.all((what.looks ? what.looks.flatMap(l => (what.modes ?? ['light']).map(mode => piece({ ...what, ask: `${what.ask}&look=${l}` }, mode))) : ['light', 'dark'].map(mode => piece(what, mode))))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 24}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px;${phone ? ' grid-template-columns: repeat(3, 1fr);' : ''} } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], again = '#order [data-el="again"]', order = { from: 'order' }, wait = 'The code is on its way';
await Promise.all([
  sheet('phone-42', 2000, [['Before, at 390 px: one types the address', at(390, 1240, 'old=1')], ['After: the code, and the same link', at(390, 1240, '')], ['A longer text: finer squares, the same width', at(390, 1240, '', { from: 'net' })], ['The code of the order is too old', at(390, 420, 'is=old', { ...order, words: 'This code is too old' })], ['Enter on the button: it waits', at(390, 420, 'is=old&stay=1', { ...order, on: again, press: true, words: wait })], ['A second later: a new code, and the focus is on the link', at(390, 420, 'is=old', { ...order, on: again, press: true, after: 1000 })], ['A phone has read it', at(390, 420, 'is=read', { ...order, words: 'Your phone has the order. Go on there' })], ['Too long for a code: the link stays', at(390, 420, 'is=long', { ...order, words: 'Too long for a code. Use the link' })], ['Dense, for a mouse', at(390, 420, 'size=dense')]]),
  sheet('desktop-42', 1800, [['Before, at 1440 px', at(1440, 640, 'old=1&size=dense')], ['After, at 1440 px, for a mouse', at(1440, 640, 'size=dense')], ['At 1024 px, for a finger', at(1024, 760, '')], ['The same: the code of the order is too old', at(1024, 760, 'is=old', { words: 'This code is too old' })]]),
  sheet('themes-42', 1800, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 640, 'size=dense'), looks }], ['1024 px, dark', { ...at(1024, 760, 'is=old', { words: 'This code is too old' }), looks, modes: ['dark'] }], ['390 px, light', { ...at(390, 1240, ''), looks }], ['390 px, dark', { ...at(390, 1240, ''), looks, modes: ['dark'] }]]),
]);
await browser.close();
