#!/usr/bin/env node
// The pictures of AR-18.24 from huge-list.html, in rcl by day and by night: node docs/plans/ar-18/pictures-24.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when nobody sees what the title says, when there is a hole in the rows, and when something is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; tick: rows that are ticked; keys: pressed one after the other; scroll: px; pick: a message that is pressed; focus: a row; see: words that must stand there; wait: ms. */
async function piece({ ask = '', wide, high, tick = [], focus, keys = [], scroll, pick, see, wait = 0 }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  await page.goto(`file://${HERE}huge-list.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(100);
  const one = n => page.getByRole('checkbox', { name: `Tick order ${n}`, exact: true });
  for (const n of tick) await one(n).click();
  if (focus) await one(focus).focus();
  if (scroll !== undefined) { await page.evaluate(px => { document.getElementById('host').shadowRoot.getElementById('box').scrollTop = px; }, scroll); await page.waitForTimeout(200); }
  for (const key of keys) await page.keyboard.press(key);
  if (pick) await page.locator(`.d-each[data-value="${pick}"], .was[value="${pick}"]`).click();
  await page.mouse.move(1, 1); await page.waitForTimeout(200 + wait);
  if (see) must(await page.getByText(see).filter({ visible: true }).count() > 0, `${name}: nobody sees "${see}"`);
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('.d-each *, .d-spot, .d-sum, .page .h, .btn, thead button, tbody [data-number], tbody th')].filter(e => e.getClientRects().length && (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' || !e.closest('table') && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1))).map(e => e.textContent));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  if (!/old=/.test(ask) && !/view=list/.test(ask)) must(await page.evaluate(() => { const r = document.getElementById('host').shadowRoot, b = r.getElementById('box').getBoundingClientRect(), head = r.querySelector('thead th').getBoundingClientRect().bottom; for (let y = head + 4; y < b.bottom - 4; y += 20) if (!r.elementFromPoint(b.left + b.width / 2, y)?.closest('tbody tr')) return false; return true; }), `${name}: there is a hole in the rows`);
  // a row that waits has no tick and no button, and it is as high as one that has them
  if (/slow=/.test(ask)) must(await page.evaluate(() => { const r = document.getElementById('host').shadowRoot, row = r.querySelector('tbody tr[aria-busy]:not([data-gap])'), high = () => row.getBoundingClientRect().height, was = high(); row.cells[0].innerHTML = '<input type="checkbox">'; row.lastElementChild.innerHTML = '<button type="button"></button>'; const is = high(); row.cells[0].replaceChildren(); row.lastElementChild.replaceChildren(); return Math.abs(is - was) < .1; }), `${name}: a row that waits has another height`);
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
  sheet('phone-24', 800, [
    ['Before: 50 rows, and the other 9,950 are on 199 more pages', at(390, 760, 'view=table&old=1')],
    ['After: all 10,000 in one table. Two were ticked at the top, and one is in the middle now', at(390, 760, 'view=table', { tick: [9999, 9996], scroll: 225000, see: '2 ticked' })],
    ['Before: a list of buttons, and nothing says which one is open', at(390, 800, 'view=list&old=1', { pick: 'garage', see: 'Two colours' })],
    ['After: the open one is marked', at(390, 800, 'view=list', { pick: 'garage', see: 'Two colours' })],
    ['Rows whose words are still on their way', at(390, 760, 'view=table&slow=60000&at=700')],
  ]),
  sheet('desktop-24', 1500, [
    ['Before, at 1440 px: 50 rows of 10,000', at(1440, 760, 'view=table&old=1'), true],
    ['After, at 1440 px: all of them, with three ticked far apart', at(1440, 760, 'view=table', { tick: [9999, 9996, 9995], scroll: 270000, see: '3 ticked' }), true],
    ['At 1024 px, dense: one key goes to the last row', at(1024, 700, 'view=table&size=dense', { focus: 9999, keys: ['End'], see: '9,984 to 10,000 of 10,000' })],
    ['At 1024 px, from right to left, with the colour taken out: all are ticked but one', at(1024, 700, 'view=table&dir=rtl&grey=1', { focus: 9999, keys: ['Control+a', 'ArrowDown', 'Space'], see: '9,999 ticked' })],
    ['Before, at 1024 px', at(1024, 560, 'view=list&old=1', { pick: 'press', see: 'the ink went through' })],
    ['After, at 1024 px: which one is open stays marked', at(1024, 560, 'view=list', { pick: 'press', see: 'the ink went through' })],
  ]),
]);
await browser.close();
