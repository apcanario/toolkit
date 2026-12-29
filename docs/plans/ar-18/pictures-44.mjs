#!/usr/bin/env node
// The pictures of AR-18.44 from bars.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-18/pictures-44.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the words over the first plot are not those that were asked for, when a word of an axis lies on another or goes out of its chart, and when a letter is smaller than 14 px.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; words: the row that the first chart reads; keys: pressed one after the other, on `on`; hand: the element under the mouse; from: how far down the page is. */
async function piece({ ask = '', wide, high, words, on, keys = [], hand, from = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 && !hand ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}bars.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  if (from) await page.evaluate(y => scrollTo(0, y), from);
  if (on) await page.locator(on).first().focus(); for (const key of keys) { await page.keyboard.press(key); await page.waitForTimeout(500); }
  if (hand) await page.locator(hand).first().hover({ force: true });
  await page.waitForTimeout(500);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0 && !e.closest('[data-el="told"]'), texts = [...root.querySelectorAll('main *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
    const cut = [...root.querySelectorAll('[data-part="chart"]')].filter(seen).flatMap(part => { const box = part.getBoundingClientRect(), all = [...part.querySelectorAll('[data-el="frame"] > span')].map(e => e.getBoundingClientRect()); return all.filter((r, i) => r.left < box.left - 1 || r.right > box.right + 1 || all.some((o, k) => k > i && r.left < o.right - .5 && o.left < r.right - .5 && r.top < o.bottom - 1 && o.top < r.bottom - 1)); }).length;
    return { cut, words: root.querySelector('#orders [data-el="at"]').textContent, small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); must(!is.cut, `${name}: ${is.cut} words of an axis are cut or lie on another`); if (words !== undefined) must(is.words === words, `${name}: "${is.words}", not "${words}"`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all((what.looks ? what.looks.flatMap(l => (what.modes ?? ['light']).map(mode => piece({ ...what, ask: `${what.ask}&look=${l}` }, mode))) : ['light', 'dark'].map(mode => piece(what, mode))))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px;${phone ? ' grid-template-columns: repeat(3, 1fr);' : ''} } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 78 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], first = '#orders [data-el="hand"]';
await Promise.all([
  sheet('phone-44', 2400, [['Before, at 390 px: the numbers alone', at(390, 1200, 'old=1')], ['After: bars beside each other. March: no number, a gap. May: 0, a line on the ground', at(390, 1200, '', { words: 'June' })], ['With no colour', at(390, 1200, 'grey=1')], ['Long names: the bars lie, and each name is whole', at(390, 640, '', { from: 750 })], ['In a pile: March lacks a number, so a broken line stands over it', at(390, 560, '', { from: 1390 })], ['Under 0 they go down', at(390, 560, '', { from: 1900 })], ['By key, one month back', at(390, 560, '', { from: 190, on: first, keys: ['ArrowLeft'], words: 'May' })], ['The same bars, lying, by key: up is the row before', at(390, 700, 'lying=1', { from: 190, on: first, keys: ['ArrowUp'], words: 'May' })], ['The table is open', at(390, 700, 'open=1', { from: 420 })], ['From right to left', at(390, 700, 'dir=rtl&at=May', { from: 190, words: 'May' })], ['At 320 px', at(320, 574, '', { from: 240 })], ['Dense, for a mouse', at(390, 700, 'size=dense')]]),
  sheet('desktop-44', 1500, [['Before, at 1440 px', at(1440, 760, 'old=1&size=dense')], ['After, at 1440 px, for a mouse, with the mouse in the middle', at(1440, 1260, 'size=dense', { hand: first })], ['With no colour', at(1440, 1260, 'size=dense&grey=1')], ['At 1024 px, for a finger, all bars lie', at(1024, 1300, 'lying=1', { words: 'June' })]]),
  sheet('themes-44', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 1260, 'size=dense&at=May'), looks }], ['1024 px, dark', { ...at(1024, 1300, 'at=March'), looks, modes: ['dark'] }], ['390 px, light', { ...at(390, 1500, ''), looks }], ['390 px, dark', { ...at(390, 1500, 'at=May'), looks, modes: ['dark'] }]]),
]);
await browser.close();
