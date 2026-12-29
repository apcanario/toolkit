#!/usr/bin/env node
// The pictures of AR-18.41 from day-report.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-18/pictures-41.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the box that was asked for is not open or goes out of the window, when something foreign of a paste is in the text, and when a letter of rcl is smaller than 14 px: portfolio has names of fields of 12 px since AR-21.4.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; open: is the box or the menu open; keys: pressed one after the other; hand: the element under the mouse. */
async function piece({ ask = '', wide, high, open = false, has, keys = [], hand }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 && !hand ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; }); page.on('dialog', () => { throw new Error(`${name}: a script of the paste ran`); });
  await page.goto(`file://${HERE}day-report.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  for (const key of keys) await page.keyboard.press(key);
  if (hand) await page.locator(hand).hover();
  await page.waitForTimeout(500);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, area = root.querySelector('[data-el="area"]'), texts = [...root.querySelectorAll('main *')].filter(e => e.getClientRects().length > 0 && e.localName !== 'textarea' && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())), box = root.querySelector(':popover-open')?.getBoundingClientRect();
    return { box: !!box, inside: !box || box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight, words: area.textContent, foreign: area.querySelectorAll('img, script, div, [style], [onclick], a:not([href^="https:"])').length, small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(/look=(?!rcl)/.test(ask) || !is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); must(is.box === open && is.inside, `${name}: the box is ${is.box ? '' : 'not '}open, or goes out of the window`); must(!is.foreign, `${name}: something foreign is in the text`); if (has) must(is.words.includes(has), `${name}: "${is.words}" has no "${has}"`);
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
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], box = { open: true };
await Promise.all([
  sheet('phone-41', 2400, [['Before, at 390 px: a plain text area', at(390, 640, 'old=1')], ['After: headings, lists and links', at(390, 640, '')], ['Pasted: a mail with a picture, a script, red words and a false link. The words and the form came in', at(390, 760, 'paste=1', { has: 'Rye, 80 kg' })], ['The box for a link, at its words', at(390, 640, 'link=1', box)], ['An address that is none', at(390, 640, 'link=1', { ...box, keys: ['Backspace', 'm', 'i', 'l', 'l', 'Enter'] })], ['The tools with no room are in the menu', at(390, 640, 'menu=1', box)], ['Bold words, by key: the tool has its point', at(390, 640, 'mark=ten minutes', { keys: ['Control+b'] })], ['Nothing is written, and it must be', at(390, 640, 'empty=1&state=missing')], ['It can only be read', at(390, 640, 'state=readonly')], ['Off', at(390, 640, 'state=disabled')], ['From right to left', at(390, 640, 'dir=rtl')], ['At 320 px', at(320, 640, '')]]),
  sheet('desktop-41', 1500, [['Before, at 1440 px', at(1440, 520, 'old=1&size=dense'), true], ['After, at 1440 px, for a mouse, with some words marked', at(1440, 520, 'size=dense&mark=ten minutes'), true], ['At 1024 px, for a finger, after a paste', at(1024, 700, 'paste=1', { has: 'Oats, 40 kg' })], ['The same, with the box for a link', at(1024, 700, 'link=1', box)]]),
  sheet('themes-41', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 520, 'size=dense&mark=ten minutes'), looks }, true], ['1024 px, dark', { ...at(1024, 700, 'paste=1'), looks, modes: ['dark'] }], ['390 px, light', { ...at(390, 700, 'link=1', box), looks }], ['390 px, dark', { ...at(390, 700, ''), looks, modes: ['dark'] }]]),
]);
await browser.close();
