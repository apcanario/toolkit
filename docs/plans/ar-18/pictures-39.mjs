#!/usr/bin/env node
// The pictures of AR-18.39 from name-foot.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-18/pictures-39.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the list that was asked for is not open or goes out of the window, when the note has other words, when the foot bar is not at the foot, and when a letter is smaller than 14 px; the name over a field has 12 px or more, as the themes have it since AR-21.4.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; list: is one open; words: what stands in the note; keys: pressed one after the other, in the note; hand: the element under the mouse; from: how far down the page is. */
async function piece({ ask = '', wide, high, list = false, words, on, keys = [], hand, from = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 && !hand ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}name-foot.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  if (from) await page.evaluate(y => scrollTo(0, y), from);
  if (on) await page.locator(on).focus(); for (const key of keys) await page.keyboard.press(key);
  if (hand) await page.locator(hand).hover();
  await page.waitForTimeout(500);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0 && !e.closest('[data-el="told"], [data-part="count"] [data-el="words"]'), texts = [...root.querySelectorAll('main *, nav *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())), box = root.querySelector('[data-el="box"]:popover-open')?.getBoundingClientRect(), bar = root.querySelector('[data-part="foot-bar"]').getBoundingClientRect();
    return { box: !!box, inside: !box || box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight, words: root.getElementById('note').value, foot: !bar.height || Math.abs(bar.bottom - innerHeight) < 1, small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize) + (e.matches('[data-part="field"] > [data-el="label"]') ? 2 : 0), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); must(is.box === list && is.inside, `${name}: the list is ${is.box ? '' : 'not '}open, or goes out of the window`); must(is.foot, `${name}: the bar is not at the foot`); if (words !== undefined) must(is.words === words, `${name}: "${is.words}", not "${words}"`);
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
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], T = text => `text=${encodeURIComponent(text)}`, open = { list: true }, link = '[data-el="link"][href="#stock"]';
await Promise.all([
  sheet('phone-39', 2400, [['Before, at 390 px: one name from a list, and links at the top', at(390, 760, 'old=1')], ['After: a note that names people, and four places at the foot', at(390, 760, '')], ['A sign opens the list, and the first one is marked', at(390, 600, T('Ask @'), open)], ['Two letters', at(390, 600, T('Ask @mi'), open)], ['By key alone: down, down, Enter', at(390, 600, T('Ask @'), { keys: ['ArrowDown', 'ArrowDown', 'Enter'], words: 'Ask @Night Shift ' })], ['# is for an order', at(390, 600, T('Late: #'), open)], ['None has these letters', at(390, 600, T('Ask @pez'), open)], ['Another place is open', at(390, 600, 'at=orders')], ['The end of the page: the last row is clear of the bar', at(390, 600, '', { from: 5000 })], ['By key: the third place has the focus', at(390, 600, '', { on: link, keys: ['Shift+Tab', 'Tab'] })], ['From right to left', at(390, 600, `dir=rtl&${T('@')}`, open)], ['At 320 px', at(320, 600, '')]]),
  sheet('desktop-39', 1500, [['Before, at 1440 px', at(1440, 560, 'old=1&size=dense'), true], ['After, at 1440 px, for a mouse', at(1440, 560, `size=dense&${T('Ask @')}`, open), true], ['At 1024 px, for a finger', at(1024, 760, T('Ask @'), open)], ['The same, with no list', at(1024, 760, 'at=orders')]]),
  sheet('themes-39', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 560, `size=dense&${T('Ask @')}`, open), looks }, true], ['1024 px, dark', { ...at(1024, 760, 'at=orders'), looks, modes: ['dark'] }], ['390 px, light', { ...at(390, 760, T('Ask @'), open), looks }], ['390 px, dark', { ...at(390, 760, 'at=orders'), looks, modes: ['dark'] }]]),
]);
await browser.close();
