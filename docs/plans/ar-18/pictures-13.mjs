#!/usr/bin/env node
// The pictures of AR-18.13 from help-split.html, in rcl by day and by night: node docs/plans/ar-18/pictures-13.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each is the whole window. The script stops when a word is cut, when something stands out of the window, or when a picture does not show what its name says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** press: what a person presses; shows: the boxes that are open then; busy: the arrow is off. */
async function piece({ ask = '', wide, high, press, shows = '', busy = false }, mode, size) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask} ${press ?? 'at rest'}, ${wide} px, ${size}, ${mode}`;
  await page.goto(`file://${HERE}help-split.html?size=${size}&mode=${mode}&${ask}`); await page.evaluate(() => document.fonts.ready);
  if (busy) await page.evaluate(() => { document.getElementById('host').shadowRoot.querySelector('#send > [data-el="main"]').ariaBusy = 'true'; });
  if (press) await page.locator(press).click(); await page.mouse.move(2, high - 2); await page.waitForTimeout(700);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = [...root.querySelectorAll('h1, label, p, a, button, [popover]')].filter(e => e.checkVisibility() && (e.textContent.trim() || e.matches('button')));
    const out = seen.filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth + .5 || b.bottom > innerHeight || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; });
    return { shows: [...root.querySelectorAll(':popover-open')].map(e => e.id).join(' '), cut: out.map(e => e.textContent.trim().slice(0, 24)), off: root.querySelector('#send > [data-el="more"]').ariaDisabled === 'true' };
  });
  must(is.shows === shows, `${name}: ${is.shows}, not ${shows}`); must(!is.cut.length, `${name}: not whole: ${is.cut.join(', ')}`); must(is.off === busy, `${name}: the arrow`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows, size, columns) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode, what.size ?? size)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 20px; } p { margin: 0 0 10px; } .whole { grid-column: 1 / -1; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const HELP = { press: '#vat-sign', shows: 'vat-help' }, WAYS = { press: '#send > [data-el="more"]', shows: 'send-ways' }, at = (wide, high, what) => ({ wide, high, ...what });
await Promise.all([
  sheet('phone-13', 800, [['Help at a field', at(390, 580, HELP)], ['Send, and the other ways', at(390, 740, WAYS)]], 'finger', 1),
  sheet('desk-13', 1500, [['At 1440 px, help is open', at(1440, 400, HELP), true], ['At 1440 px, dense, the other ways are open', at(1440, 400, { ...WAYS, size: 'dense' }), true]], 'finger', 1),
  sheet('sizes-13', 1500, [['At 1024 px, help is open', at(1024, 460, HELP), true], ['At 1024 px, the other ways, with no room under them', at(1024, 460, WAYS), true], ['While it sends, the arrow is off', at(390, 620, { busy: true })], ['Dense, at 390 px', at(390, 620, { ...HELP, size: 'dense' })], ['From right to left', at(390, 620, { ...HELP, ask: 'dir=rtl' })], ['From right to left, the other ways', at(390, 740, { ...WAYS, ask: 'dir=rtl' })]], 'finger', 2),
  sheet('before-after-13', 1500, [['Before: the hint is always there, and one button for each way', at(390, 960, { ask: 'old=1' })], ['After', at(390, 960)], ...[1024, 1440].flatMap(w => [[`Before, at ${w} px`, at(w, 520, { ask: 'old=1' }), true], [`After, at ${w} px`, at(w, 520), true]])], 'finger', 2),
]);
await browser.close();
