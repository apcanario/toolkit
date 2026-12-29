#!/usr/bin/env node
// The pictures of AR-18.17 from one-day.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-18/pictures-17.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when the box that was asked for is not open or goes out of the window, when another day is picked, and when a letter is smaller than 14 px; the name over a field has 12 px or more, as the themes have it since AR-21.4. The clock stands at 9 December 2026.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; visit, begins: what the two have; keys: pressed one after the other, from the element `on`; hand: the element under the mouse; opened: the box is open at the end; from: how far down the page is. */
async function piece({ ask = '', wide, high, visit, begins, on, keys = [], hand, opened = false, from = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 && !hand ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.clock.setFixedTime(new Date(2026, 11, 9, 12));
  await page.goto(`file://${HERE}one-day.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
  if (from) await page.evaluate(y => scrollTo(0, y), from);
  if (on) await page.locator(on).first().focus(); for (const key of keys) await page.keyboard.press(key);
  if (hand) await page.locator(hand).first().hover();
  await page.waitForTimeout(500);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, texts = [...root.querySelectorAll('main *')].filter(e => e.checkVisibility() && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())), box = root.querySelector('[data-el="box"]:popover-open')?.getBoundingClientRect();
    return { box: box && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight, visit: root.querySelector('[name="visit"]').value, begins: root.getElementById('begins').value, small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize) + (e.matches('[data-part="field"] > [data-el="label"]') ? 2 : 0), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); must(is.box === (opened || /open=/.test(ask) ? true : undefined), `${name}: the box is not open, or goes out of the window`); if (visit) must(is.visit === visit, `${name}: ${is.visit}, not ${visit}`); if (begins) must(is.begins === begins, `${name}: ${is.begins}, not ${begins}`);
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
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], picked = '[data-is="picked"]', month = '[data-part="month"] ', cal = { from: 380, on: '[data-part="date"] > [data-el="opener"]', keys: ['Enter'], opened: true };
await Promise.all([
  sheet('phone-17', 800, [['Before, at 390 px: two fields of the browser', at(390, 640, 'old=1')], ['After: a month to pick from, and a date', at(390, 1000, '', { visit: '2026-12-16', begins: '2026-12-14' })], ['The date with its calendar', at(390, 740, '', cal)], ['By key alone: three days on, and Enter', at(390, 660, '', { on: month + picked, keys: ['ArrowRight', 'ArrowRight', 'ArrowRight', 'Enter'], visit: '2026-12-19' })], ['The arrow stands on a day that is not free, and Enter takes nothing', at(390, 660, '', { on: month + picked, keys: ['ArrowDown', 'ArrowRight', 'Enter'], visit: '2026-12-16' })], ['A hand on a day', at(390, 660, '', { hand: month + '[value="2026-12-18"]' })], ['Typed: a Sunday, which is not free', at(390, 360, 'typed=2026-12-20', { from: 640 })], ['The week begins on Sunday, and the words are Portuguese: both are of the app', at(390, 660, 'week=7&lang=pt')], ['From right to left', at(390, 1000, 'dir=rtl')]]),
  sheet('desktop-17', 1500, [['Before, at 1440 px', at(1440, 420, 'old=1&size=dense'), true], ['After, at 1440 px, for a mouse', at(1440, 500, 'size=dense&open=1'), true], ['At 1024 px, for a finger', at(1024, 700, 'open=1')], ['The same, closed', at(1024, 700, '')]]),
  sheet('themes-17', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 500, 'size=dense&open=1'), looks }, true], ['1024 px, dark', { ...at(1024, 700, 'open=1'), looks, modes: ['dark'] }], ['390 px, light', { ...at(390, 1000, ''), looks }], ['390 px, the calendar of the date, dark', { ...at(390, 740, '', cal), looks, modes: ['dark'] }]]),
]);
await browser.close();
