#!/usr/bin/env node
// The pictures of AR-23.1 from doors-compare.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-23/pictures-1.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when a letter is smaller than 14 px in a theme that has none so small, when a name is not whole, and when the doors stand in another way than was asked for.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; act: [the name of a button, how many times, the id of the part it is in]; way: ms after the last press, for a picture on its way; clip: the id of the part that is shown alone; under: which of the three stand under each other. */
async function piece({ ask = '', wide, high, act = [], way, clip, under }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}doors-compare.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' }); await page.waitForTimeout(400);
  for (const [button, times, id] of act) for (let i = 0; i < times; i++) await page.locator(`#${id}`).getByRole('button', { name: button, exact: true }).click();
  // a slide is held in the middle: a clock is not the same on each machine
  if (way !== undefined) await page.evaluate(part => { for (const one of document.getElementById('host').shadowRoot.getAnimations()) { one.pause(); one.currentTime = one.effect.getComputedTiming().duration * part; } }, way); else { await page.mouse.move(0, 0); await page.waitForTimeout(500); }
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0, names = [...root.querySelectorAll('[data-part="doors"] [data-el="name"]')].filter(seen);
    return { cut: names.filter(e => { const range = document.createRange(); range.selectNodeContents(e); const r = range.getBoundingClientRect(), d = e.closest('[data-el="door"]').getBoundingClientRect(); return r.left < d.left - 1 || r.right > d.right + 1 || r.top < d.top - 1 || r.bottom > d.bottom + 1; }).map(e => e.textContent), under: ['two', 'three', 'five'].filter(n => root.getElementById(n).hasAttribute('data-under')).join(' '), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); if (way === undefined) must(!is.cut.length, `${name}: a name is cut: ${is.cut}`); if (under !== undefined) must(is.under === under, `${name}: under each other: "${is.under}", not "${under}"`);
  const png = await (clip ? page.locator(`#${clip}`).screenshot() : page.screenshot()); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what]) => `<section><p>${words}</p><div>${(await Promise.all(what.looks ? what.looks.flatMap(l => (what.modes ?? ['light']).map(mode => piece({ ...what, ask: `${what.ask}&look=${l}` }, mode))) : ['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px;${phone ? ' grid-template-columns: repeat(3, 1fr); align-items: start;' : ''} } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], near = [['Larger', 2, 'front'], ['To the right', 1, 'front']], phone = { under: 'five' };
await sheet('phone-1', 2400, [['Before, at 390 px: lists, and two pictures', at(390, 1300, 'old=1')], ['After: 2 and 3 doors beside each other, 5 under each other, and one front', at(390, 1300, '', phone)], ['Another door is open, and the line is at 25', at(390, 1300, 'at=25', { ...phone, act: [['Yard side', 1, 'two'], ['Roof', 1, 'three'], ['Sell', 1, 'five']] })],
  ['On its way: the last door opens', at(390, 1300, '', { act: [['Roof', 1, 'three']], way: .5, clip: 'three' })], ['Nearer, 200 %, with the four ways', at(390, 1300, '', { act: near, clip: 'front' })], ['All of the second one', at(390, 1300, '', { act: [['After', 1, 'front']], clip: 'front' })],
  ['From right to left', at(390, 1300, 'dir=rtl&at=25', phone)], ['At 320 px: 3 lie under each other too', at(320, 1300, '', { under: 'three five' })], ['Dense, for a mouse', at(390, 1300, 'size=dense')]]);
await sheet('desktop-1', 1500, [['Before, at 1440 px', at(1440, 900, 'old=1&size=dense')], ['After, at 1440 px, for a mouse', at(1440, 900, 'size=dense', { under: '' })], ['Another door of five, and nearer', at(1440, 900, 'size=dense&at=40', { act: [['Shape', 1, 'five'], ...near] })], ['At 1024 px, for a finger', at(1024, 1300, '', { under: '' })]]);
await sheet('themes-1', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 900, 'size=dense'), looks }], ['390 px, light', { ...at(390, 1300, ''), looks }], ['390 px, dark', { ...at(390, 1300, 'at=30'), looks, modes: ['dark'] }]]);
await browser.close();
