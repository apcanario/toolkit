#!/usr/bin/env node
// The pictures of AR-18.40 from picture-row.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-18/pictures-40.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the words under the first row are not those that were asked for, when a picture in a row is cut at its side, and when a letter is smaller than 14 px.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; words: what stands under the first row, '' when all fit; keys: pressed one after the other, on `on`; hand: the element under the mouse; from: how far down the page is. */
async function piece({ ask = '', wide, high, words, on, keys = [], hand, from = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 && !hand ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}picture-row.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  if (from) await page.evaluate(y => scrollTo(0, y), from);
  if (on) await page.locator(on).first().focus(); for (const key of keys) { await page.keyboard.press(key); await page.waitForTimeout(500); }
  if (hand) await page.locator(hand).first().hover();
  await page.waitForTimeout(500);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0 && !e.closest('[data-el="told"]'), texts = [...root.querySelectorAll('main *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
    const cut = [...root.querySelectorAll('[data-part="picture-row"]')].filter(seen).flatMap(row => { const box = row.querySelector('[data-el="list"]').getBoundingClientRect(); return [...row.querySelectorAll('[data-el="item"]')].filter(e => { const r = e.getBoundingClientRect(), into = Math.min(r.right, box.right) - Math.max(r.left, box.left); return into > 5 && into < r.width - 1; }); }).length;
    const foot = root.querySelector('#with [data-el="foot"]'); return { cut, words: foot.hidden ? '' : foot.querySelector('[data-el="at"]').textContent, small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); must(!is.cut, `${name}: ${is.cut} pictures are cut`); if (words !== undefined) must(is.words === words, `${name}: "${is.words}", not "${words}"`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all((what.looks ? what.looks.flatMap(l => (what.modes ?? ['light']).map(mode => piece({ ...what, ask: `${what.ask}&look=${l}` }, mode))) : ['light', 'dark'].map(mode => piece(what, mode))))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px;${phone ? ' grid-template-columns: repeat(3, 1fr);' : ''} } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], link = '#with [data-el="link"]', after = '#with [data-el="after"]', row = { from: 470 };
await Promise.all([
  sheet('phone-40', 2400, [['Before, at 390 px: all of it under each other', at(390, 1050, 'old=1')], ['After: two at a time, and what is left', at(390, 1050, '', { words: '1 to 2 of 7' })], ['The button was pressed', at(390, 620, 'on=1', { ...row, words: '3 to 4 of 7' })], ['The end: the button is off', at(390, 620, 'on=3', { ...row, words: '6 to 7 of 7' })], ['By key alone: right, right', at(390, 620, '', { ...row, on: link, keys: ['ArrowRight', 'ArrowRight'], words: '2 to 3 of 7' })], ['Enter on the button: the focus stays there', at(390, 620, '', { ...row, on: after, keys: ['Enter'], words: '3 to 4 of 7' })], ['A hand on a picture', at(390, 620, '', { ...row, hand: link })], ['One at a time, and nothing to press in it', at(390, 620, '', { from: 860 })], ['Two things: all fit, no button', at(390, 620, 'few=1', { ...row, words: '' })], ['From right to left', at(390, 620, 'dir=rtl&on=1', { ...row, words: '3 to 4 of 7' })], ['At 320 px', at(320, 620, '', { from: 420 })], ['Dense, for a mouse', at(390, 620, 'size=dense', { from: 420 })]]),
  sheet('desktop-40', 1500, [['Before, at 1440 px', at(1440, 1000, 'old=1&size=dense')], ['After, at 1440 px, for a mouse', at(1440, 1000, 'size=dense', { words: '1 to 5 of 7' })], ['At 1024 px, for a finger', at(1024, 1000, '', { words: '1 to 4 of 7' })], ['The same, one step on', at(1024, 1000, 'on=1', { words: '4 to 7 of 7' })]]),
  sheet('themes-40', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 1000, 'size=dense'), looks }], ['1024 px, dark', { ...at(1024, 1000, 'on=1'), looks, modes: ['dark'] }], ['390 px, light', { ...at(390, 1050, ''), looks }], ['390 px, dark', { ...at(390, 1050, 'on=1'), looks, modes: ['dark'] }]]),
]);
await browser.close();
