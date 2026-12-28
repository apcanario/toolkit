#!/usr/bin/env node
// The pictures of AR-18.21 from tree-panes.html, in rcl by day and by night: node docs/plans/ar-18/pictures-21.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when a key does not lead where it should, when the bar is not where it was put, and when something is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; keys: [key, the value of the line that then has the focus]; waits: 2024 is open and on its way; bar: [key, times, where the bar then stands]; held: the mouse holds the bar and has moved it by so many px; down: to scroll. */
async function piece({ ask = '', wide, high, keys, waits, bar, held, down }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  await page.goto(`file://${HERE}tree-panes.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(100);
  const focus = () => page.evaluate(() => { const e = document.getElementById('host').shadowRoot.activeElement; return e?.dataset.value ?? e?.id ?? ''; }), place = () => page.locator('#bar').getAttribute('aria-valuenow').then(Number);
  if (keys) { await page.locator('#tree [tabindex="0"]').focus(); for (const [key, want] of keys) { await page.keyboard.press(key); must(await focus() === want, `${name}: ${key} leads to ${await focus()}, not to ${want}`); } }
  if (waits) { await page.locator('[data-value="y2024"] [data-el="turn"]').click(); must(await page.locator('[data-value="y2024"] [data-el="waits"]').isVisible(), `${name}: 2024 does not wait`); }
  if (bar) { await page.locator('#bar').focus(); for (let i = 0; i < bar[1]; i++) await page.keyboard.press(bar[0]); must(await place() === bar[2], `${name}: the bar stands at ${await place()}, not at ${bar[2]}`); }
  if (held) { const r = await page.locator('#bar').boundingBox(), was = await place(); await page.mouse.move(r.x + r.width / 2, r.y + 300); await page.mouse.down(); await page.mouse.move(r.x + r.width / 2 + held, r.y + 300, { steps: 4 }); must(await place() !== was, `${name}: the bar did not move`); }
  if (down) await page.evaluate(y => scrollTo(0, y), down);
  await page.waitForTimeout(200);
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('.d-its-name, .what, .facts > *, .tells, summary, button')].filter(e => e.getClientRects().length && (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map(e => e.textContent));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  if (waits) must(await page.locator('[data-value="y2024"] [data-el="waits"]').isVisible(), `${name}: 2024 is there already`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more });
await Promise.all([
  sheet('phone-21', 800, [['Before: one disclosure in another, and each paper a button', at(390, 780, 'old=1')], ['After: one tree, and what is chosen has the ground and the point', at(390, 700, '')], ['By key: the letter R led to “Recipes”. The ring at “Ended” says that the chosen one is in it', at(390, 700, 'pick=quay', { keys: [['r', 'recipes']] })], ['2024 is open, and its papers are on their way', at(390, 700, 'wait=60000', { waits: true })], ['The paper stands under the tree: there is no room beside it, so there is no bar', at(390, 620, '', { down: 520 })]]),
  sheet('desktop-21', 1500, [['Before, at 1440 px: two columns that nobody can move', at(1440, 700, 'old=1'), true], ['After, at 1440 px: the bar went four steps by key', at(1440, 700, '', { bar: ['ArrowRight', 4, 38] }), true], ['At 1024 px, dense: the mouse holds the bar', at(1024, 680, 'size=dense', { held: 120 })], ['At 1024 px: the tree is closed, and the bar is the way back', at(1024, 720, 'shut=1')], ['At 1024 px: one over the other', at(1024, 720, 'way=down&at=60')], ['At 1024 px, from right to left, with the colour taken out', at(1024, 720, 'dir=rtl&grey=1&pick=quay')]]),
]);
await browser.close();
