#!/usr/bin/env node
// The pictures of AR-18.22 from ask-open.html, in rcl by day and by night: node docs/plans/ar-18/pictures-22.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when a row does not open, when a key does not lead where it should, when nobody sees what the title says, and when something is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; tap: the arrow of the order to press; focus: the arrow that has the focus; yes: ms after a yes to the question; see: words that must stand there; down: to scroll. */
async function piece({ ask = '', wide, high, tap, focus, yes, see, down }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`, turn = value => page.locator(`[data-order="${value}"] [data-tick] button`);
  await page.goto(`file://${HERE}ask-open.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(100);
  if (tap) { await turn(tap).click(); must(await turn(tap).getAttribute('aria-expanded') === 'true', `${name}: ${tap} is not open`); }
  if (focus) { await page.locator('[data-order="311"] [data-tick] button').focus(); for (let i = 0; i < 9 && !await turn(focus).evaluate(e => e.matches(':focus')); i++) await page.keyboard.press('ArrowDown'); must(await turn(focus).evaluate(e => e.matches(':focus-visible')), `${name}: the arrows do not lead to ${focus}`); }
  if (yes !== undefined) { await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await page.waitForTimeout(yes); }
  if (down) await page.evaluate(y => scrollTo(0, y), down);
  await page.waitForTimeout(300);
  if (see) must(await page.getByText(see).filter({ visible: true }).count() > 0, `${name}: nobody sees "${see}"`);
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('[data-inner] *, .d-sure *, .p-danger > *, .page > .h, .btn')].filter(e => e.getClientRects().length && (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' || e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map(e => e.textContent));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  if (/ask=/.test(ask) && !/old/.test(ask)) must(await page.evaluate(() => { const r = document.getElementById('host').shadowRoot.getElementById('sure').getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }), `${name}: the question is not whole`);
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
  sheet('phone-22', 800, [['Before: a row shows its columns alone, and the question stands under the table', at(390, 660, 'old=1&ask=312')], ['After: a row opens, and what is in the order stands under it', at(390, 660, 'open=313', { see: '20 rolls' })], ['The question hangs on the button that was pressed', at(390, 660, 'open=313&ask=313', { see: 'Nobody can bring it back' })], ['The order did not go, and the box says so', at(390, 660, 'open=311&ask=311', { yes: 1100, see: 'It is still there' })], ['One is on its way, and with ticks the arrow stands before the tick', at(390, 660, 'ticks=1&open=311&wait=60000', { tap: '312', see: 'The order is on its way' })], ['The order did not come', at(390, 660, 'open=314&wait=50', { see: 'Load it again' })]]),
  sheet('desktop-22', 1500, [['Before, at 1440 px', at(1440, 620, 'old=1&ask=312'), true], ['After, at 1440 px: two rows are open, and the question hangs on its button', at(1440, 620, 'open=311,313&ask=311', { see: 'Nobody can bring it back' }), true], ['At 1024 px, dense: the arrow keys led to the third row', at(1024, 640, 'size=dense&open=311,313', { focus: '313' })], ['At 1024 px, dense: the order is being taken away', at(1024, 640, 'size=dense&slow=1&open=313&ask=313', { yes: 500, see: 'It is being taken away' })], ['At 1024 px, with ticks: all rows but one are closed', at(1024, 640, 'ticks=1&open=313', { see: '20 rolls' })], ['At 1024 px, from right to left, with the colour taken out', at(1024, 640, 'dir=rtl&grey=1&open=311&ask=311')]]),
]);
await browser.close();
