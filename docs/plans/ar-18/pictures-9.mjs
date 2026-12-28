#!/usr/bin/env node
// The pictures of AR-18.9 from work-table.html, in rcl by day and by night: node docs/plans/ar-18/pictures-9.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each is the whole window. The script stops when a word beside the table is cut, or when a picture does not show what its name says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; shows: what a person must see; open: the row whose menu is open; side: how far the rows went; then: the state that comes while the rows are there. */
async function piece({ ask = '', wide, high, shows, open, side, then }, mode, size) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${size}, ${mode}`;
  await page.goto(`file://${HERE}work-table.html?size=${size}&mode=${mode}&${ask}`); await page.evaluate(() => document.fonts.ready);
  if (then) await page.evaluate(is => { window.work.querySelector('[data-el="waiting"]').dataset.after = 0; window.work.dataset.is = is; }, then);
  await page.waitForTimeout(/is=work/.test(ask) ? 1300 : 300);
  if (side) await page.locator('#box').evaluate((e, x) => { e.scrollLeft = x; }, side);
  if (open) { await page.getByRole('button', { name: `Actions for invoice ${open}` }).click(); await page.mouse.move(2, high - 2); } await page.waitForTimeout(400);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e?.checkVisibility(), has = [];
    if (seen(root.querySelector('#rows tr'))) has.push('rows'); if (seen(root.getElementById('none'))) has.push('none'); for (const n of ['start', 'failed']) if (seen(root.querySelector(`[data-el="${n}"]`))) has.push(n); if (root.querySelector('[data-part="menu"]:popover-open')) has.push('menu');
    const cut = [...root.querySelectorAll('h1, h2, p, button, caption, span')].filter(e => !e.closest('td, th') && seen(e) && !e.matches('[data-el="done"]') && e.textContent.trim()).filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth + .5 || b.bottom > innerHeight || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; });
    return { shows: has.join(' '), cut: cut.map(e => e.textContent.trim().slice(0, 24)) };
  });
  must(is.shows === shows, `${name}: ${is.shows}, not ${shows}`); must(!is.cut.length, `${name}: not whole: ${is.cut.join(', ')}`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows, size, columns) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode, size)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 20px; } p { margin: 0 0 10px; } .whole { grid-column: 1 / -1; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, shows, ask, more) => ({ wide, high, shows, ask, ...more });
await Promise.all([
  sheet('phone-9', 800, [['The table for work, at 390 px', at(390, 640, 'rows')], ['What one can do with a row', at(390, 640, 'rows menu', '', { open: 1498 })], ['The rows are on their way', at(390, 480, 'start', 'is=work')], ['Nothing here', at(390, 480, 'none', 'is=none')], ['At 1440 px: 20 columns, 500 rows', at(1440, 640, 'rows'), true]], 'finger', 1),
  sheet('table-9', 1500, [['At 1440 px', at(1440, 640, 'rows'), true], ['At 1024 px, the rows went to the side: two columns and the buttons stay', at(1024, 640, 'rows', '', { side: 700 }), true], ['At 390 px', at(390, 640, 'rows')], ['At 390 px, long words whole', at(390, 640, 'rows', 'whole=1', { side: 90 })]], 'finger', 2),
  sheet('dense-9', 1500, [['Dense, at 1440 px, with the menu of a row', at(1440, 560, 'rows menu', '', { open: 1497 }), true], ['Dense, at 1024 px', at(1024, 560, 'rows')], ['Dense, at 390 px', at(390, 560, 'rows')]], 'dense', 2),
  sheet('states-9', 1500, [['On their way', at(390, 480, 'start', 'is=work')], ['Nothing here', at(390, 480, 'none', 'is=none')], ['They did not come', at(390, 480, 'failed', 'is=failed')], ['They did not come, and older rows are there', at(390, 640, 'rows failed', '', { then: 'failed' })], ['On their way, at 1024 px', at(1024, 480, 'start', 'is=work')], ['Nothing here, at 1024 px', at(1024, 480, 'none', 'is=none')]], 'finger', 2),
  sheet('before-after-9', 1500, [['Before: the part table, at 390 px', at(390, 640, 'rows', 'old=1')], ['After, at 390 px', at(390, 640, 'rows')], ['Before, at 1024 px', at(1024, 600, 'rows', 'old=1')], ['After, at 1024 px', at(1024, 600, 'rows')]], 'finger', 2),
]);
await browser.close();
