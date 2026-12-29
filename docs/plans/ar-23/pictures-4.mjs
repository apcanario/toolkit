#!/usr/bin/env node
// The pictures of AR-23.4 from handles.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-23/pictures-4.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when a word is smaller than 14 px, is cut or goes out of its box, when a number is cut, when two things that one presses have less than 4 px between them or lie on each other, and when a handle in the place is smaller than its hit. It asks that at 390, 1024 and 1440 px in the four themes, also with each word 40 percent longer.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; act(page): what a hand does first; clip: the id of the part that is shown alone; only: no picture, the questions alone. */
async function piece({ ask = '', wide, high, act, clip, only }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: only ? 1 : wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}handles.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' }); await page.waitForTimeout(300);
  await act?.(page); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0, box = e => e.getBoundingClientRect(), hit = document.getElementById('host').dataset.size === 'dense' ? 24 : 44;
    const words = [...root.querySelectorAll('[data-el="foot"] button, [data-el="size"], h2, [data-el="label"], .over p, .looks button')].filter(e => seen(e) && !e.closest('[data-el="view"]') && e.textContent.trim()), numbers = [...root.querySelectorAll('input')].filter(seen), press = [...root.querySelectorAll('.looks button, [data-el="foot"] button, [data-part="number-field"]')].filter(seen);
    const near = []; press.forEach((a, i) => press.slice(i + 1).forEach(b => { const p = box(a), q = box(b), x = Math.max(p.left - q.right, q.left - p.right), y = Math.max(p.top - q.bottom, q.top - p.bottom); if (Math.max(x, y) < 3.9) near.push(`${a.textContent || a.ariaLabel || 'number'} and ${b.textContent || b.ariaLabel || 'number'}`); }));
    return { fits: document.documentElement.scrollWidth <= innerWidth, small: [...words, ...numbers].filter(e => parseFloat(getComputedStyle(e).fontSize) < 14).map(e => e.textContent || e.value), cut: [...words, ...numbers].filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth || box(e).right > innerWidth + 1).map(e => e.textContent || e.value), near,
      hit: [...root.querySelectorAll('[data-on] > [data-el="grips"] > *')].filter(e => seen(e) && Math.min(e.offsetWidth, e.offsetHeight) < hit).length };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters too small: ${is.small}`); must(!is.cut.length, `${name}: cut: ${is.cut}`); must(!is.near.length, `${name}: too near: ${is.near}`); must(!is.hit, `${name}: a handle is too small`);
  const png = only ? null : await (clip ? page.locator(`#${clip}`).screenshot() : page.screenshot()); await page.close();
  return png && `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what]) => `<section><p>${words}</p><div>${(await Promise.all(what.looks ? what.looks.flatMap(l => (what.modes ?? ['light']).map(mode => piece({ ...what, ask: `${what.ask}&look=${l}` }, mode))) : ['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px;${phone ? ' grid-template-columns: repeat(3, 1fr); align-items: start;' : ''} } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 82 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'];
/** Pulls a handle of the part `id`: way, or "turn", or "" for the box. */
const pull = (id, way, dx, dy) => async page => { const e = page.locator(`#${id} [data-on]`).locator(way === 'turn' ? '[data-el="turn"]' : way ? `[data-way="${way}"]` : '[data-el="grips"]'); await e.scrollIntoViewIfNeeded(); const b = await e.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 4 }); await page.mouse.up(); await page.mouse.move(0, 0); };
const near = (id, times) => async page => { for (let i = 0; i < times; i++) await page.locator(`#${id}`).getByRole('button', { name: 'Larger', exact: true }).click(); await page.waitForTimeout(400); };
const all = (...acts) => async page => { for (const act of acts) await act(page); }, focus = id => page => page.locator(`#${id} [data-on]`).evaluate(e => e.focus({ focusVisible: true }));
const turned = all(pull('note', 'turn', 60, 40), pull('crop', 'bottom right', 30, 40));
// the questions alone, with no picture: each theme, each width, and the words 40 percent longer
const ask = ['rcl', ...looks].flatMap(l => [390, 1024, 1440].flatMap(wide => ['', '&long=1'].flatMap(long => ['finger', 'dense'].map(size => () => piece({ ask: `look=${l}&size=${size}${long}`, wide, high: 900, only: true }, 'light')))));
await Promise.all(Array.from({ length: 4 }, async () => { for (let one = ask.shift(); one; one = ask.shift()) await one(); }));
console.log('390, 1024 and 1440 px in four themes, for a finger and a mouse, also with words 40 percent longer: nothing cut, nothing too near');
await sheet('phone-4', 2400, [['Before, at 390 px: one looks at the work, and nothing on it can be moved', at(390, 1500, 'old=1')], ['After: a note on a poster, and a crop frame', at(390, 1500, '')], ['The note turned and the frame pulled larger, each with a finger', at(390, 1500, '', { act: turned })],
  ['200 %: the handles are as large as before', at(390, 1500, '', { act: near('note', 2), clip: 'note' })], ['With the focus of the keys', at(390, 1500, '', { act: focus('note'), clip: 'note' })], ['Two things on one page: the one that is on has the handles', at(390, 1500, '', { clip: 'two' })]]);
await sheet('desktop-4', 1500, [['Before, at 1440 px', at(1440, 1240, 'old=1&size=dense')], ['After, at 1440 px, for a mouse', at(1440, 1240, 'size=dense')], ['At 1024 px, for a finger', at(1024, 1240, '')]]);
await sheet('themes-4', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 1240, 'size=dense'), looks }], ['1024 px, dark', { ...at(1024, 1240, ''), looks, modes: ['dark'] }], ['390 px, light', { ...at(390, 1500, ''), looks }], ['390 px, dark, each word 40 percent longer', { ...at(390, 1500, 'long=1'), looks, modes: ['dark'] }]]);
await browser.close();
