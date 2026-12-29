#!/usr/bin/env node
// The pictures of AR-23.3 from stage.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-23/pictures-3.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when a word of a button or a size is smaller than 14 px, when something stands under the place in another way than before, and when a work goes further than its edge.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; act: [the name of a button, how many times, the id of the part it is in]; focus: the id of the part whose place has the focus; clip: the id of the part that is shown alone. */
async function piece({ ask = '', wide, high, act = [], focus, clip }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}stage.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' }); await page.waitForTimeout(300);
  const feet = () => page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('[data-el="foot"]')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.y + scrollY), Math.round(r.height)]; }).join()), before = await feet();
  for (const [button, times, id] of act) for (let i = 0; i < times; i++) await page.locator(`#${id}`).getByRole('button', { name: button, exact: true }).click({ force: true });
  if (focus) await page.locator(`#${focus} > [data-el="view"]`).evaluate(e => e.focus({ focusVisible: true }));
  await page.mouse.move(0, 0); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0;
    return { fits: document.documentElement.scrollWidth <= innerWidth, small: [...root.querySelectorAll('[data-el="foot"] button, [data-el="size"], h2')].filter(e => seen(e) && !e.closest('article') && parseFloat(getComputedStyle(e).fontSize) < 14).map(e => e.textContent),
      far: [...root.querySelectorAll('[data-moves]')].filter(e => { const v = e.getBoundingClientRect(), w = e.querySelector('[data-el="work"] > *').getBoundingClientRect(); return w.width > v.width + 1 && (w.left > v.left + 1 || w.right < v.right - 1) || w.height > v.height + 1 && (w.top > v.top + 1 || w.bottom < v.bottom - 1); }).length };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${is.small}`); must(!is.far, `${name}: a work goes further than its edge`); must(await feet() === before, `${name}: what stands under a place moved`);
  const png = await (clip ? page.locator(`#${clip}`).screenshot() : page.screenshot()); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what]) => `<section><p>${words}</p><div>${(await Promise.all(what.looks ? what.looks.flatMap(l => (what.modes ?? ['light']).map(mode => piece({ ...what, ask: `${what.ask}&look=${l}` }, mode))) : ['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px;${phone ? ' grid-template-columns: repeat(3, 1fr); align-items: start;' : ''} } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], read = ['Width', 1, 'report'], print = [['Larger', 4, 'poster'], ['Down', 9, 'poster']];
await Promise.all([
  sheet('phone-3', 2400, [['Before, at 390 px: as wide as the page, and nobody reads the small print', at(390, 1220, 'old=1')], ['After: all of each work, whole in its place', at(390, 1220, '')], ['A page at the width of the place, at its top', at(390, 1220, '', { act: [read] })],
    ['The small print of the poster, 400 %', at(390, 1220, '', { act: print, clip: 'poster' })], ['With the focus of the keys, 200 %', at(390, 1220, '', { act: [['Larger', 2, 'picture']], focus: 'picture', clip: 'picture' })], ['At 320 px', at(320, 1220, '', { clip: 'slide' })]]),
  sheet('desktop-3', 1500, [['Before, at 1440 px', at(1440, 1210, 'old=1&size=dense')], ['After, at 1440 px, for a mouse: a page to read, and the small print of a poster', at(1440, 1210, 'size=dense', { act: [read, ...print] })], ['At 1024 px, for a finger', at(1024, 1300, '', { act: [read, ...print] })]]),
  sheet('themes-3', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 1210, 'size=dense', { act: [read, ...print] }), looks }], ['1024 px, dark', { ...at(1024, 1300, '', { act: [read, ...print] }), looks, modes: ['dark'] }], ['390 px, light', { ...at(390, 1220, '', { act: [read] }), looks }], ['390 px, dark', { ...at(390, 1220, '', { act: [read] }), looks, modes: ['dark'] }]]),
]);
await browser.close();
