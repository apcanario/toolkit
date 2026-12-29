#!/usr/bin/env node
// The pictures of AR-23.6 from undo.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-23/pictures-6.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when a word of a button or of what is said is smaller than 14 px, when the tool under it moves by a step that goes back, and when a word is cut or goes out of its box.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), PLAY = ['A lamp', 'Right', 'Down', 'Down'], must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; act: the names of buttons, pressed in the tool; keys: pressed after it; late: the second tool is asked too; clip: what is shown alone. */
async function piece({ ask = '', wide, high, act = PLAY, keys = [], late = false, clip }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}undo.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  const floor = () => page.locator('#floor').evaluate(e => e.getBoundingClientRect().y + scrollY), before = await floor();
  for (const button of act) await page.locator('.side').getByRole('button', { name: button, exact: true }).click();
  for (const key of keys) await page.keyboard.press(key);
  if (late) { await page.locator('#book').click(); await page.locator('#slow > [data-el="back"]').click(); await page.locator('#slow > [aria-busy]').waitFor(); }
  await page.mouse.move(0, 0); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(250);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = [...root.querySelectorAll('button, [data-el="said"], h1, h2')].filter(e => e.getClientRects().length);
    return { fits: document.documentElement.scrollWidth <= innerWidth, small: seen.filter(e => parseFloat(getComputedStyle(e).fontSize) < 14).map(e => e.textContent), cut: seen.filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 && e.localName !== 'h1' && e.localName !== 'h2').map(e => e.textContent) };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${is.small}`); must(!is.cut.length, `${name}: cut: ${is.cut}`); must(await floor() === before, `${name}: the tool under it moved`);
  const png = await (clip ? page.locator(clip).screenshot() : page.screenshot()); if (late) must(await page.locator('#slow > [aria-busy]').count() === 1, `${name}: the step has ended before the picture`); await page.close();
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
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], keys = ['Control+z'], TOP = '#steps';
await Promise.all([
  sheet('phone-6', 2400, [['Before, at 390 px: what is moved stays moved', at(390, 1120, 'old=1')], ['After: the last step went back, by key', at(390, 1120, '', { keys })], ['Words that are 40 percent longer', at(390, 1120, 'long=1', { keys })],
    ['At rest, with no step yet', at(390, 700, '', { act: [], clip: TOP })], ['No step is left', at(390, 700, '', { keys: Array(5).fill('Control+z'), clip: TOP })], ['A step that takes time', at(390, 700, 'wait=60000', { act: [], late: true, clip: '#slow' })]]),
  sheet('desktop-6', 1500, [['Before, at 1440 px', at(1440, 900, 'old=1&size=dense')], ['After, at 1440 px, for a mouse', at(1440, 900, 'size=dense', { keys })], ['At 1024 px, for a finger', at(1024, 800, '', { keys })]]),
  sheet('themes-6', 1500, [['The same page in esc, portfolio and grv: 1440 px, light', { ...at(1440, 900, 'size=dense', { keys }), looks }], ['1024 px, dark', { ...at(1024, 800, '', { keys }), looks, modes: ['dark'] }], ['390 px, light, words that are 40 percent longer', { ...at(390, 1120, 'long=1', { keys }), looks }], ['390 px, dark', { ...at(390, 1120, '', { keys }), looks, modes: ['dark'] }]]),
]);
await browser.close();
