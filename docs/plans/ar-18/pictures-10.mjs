#!/usr/bin/env node
// The pictures of AR-18.10 from pick-rows.html, in rcl by day and by night: node docs/plans/ar-18/pictures-10.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each is the whole window. The script stops when a word beside the table is cut, or when a picture does not show what its name says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; says: the words of the line; more: its menu is open; done: the tool that is pressed, and what is said then. */
async function piece({ ask = '', wide, high, says, more, done }, mode, size) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${size}, ${mode}`;
  await page.goto(`file://${HERE}pick-rows.html?size=${size}&mode=${mode}&${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
  if (more) { await page.getByRole('button', { name: 'More' }).click(); await page.mouse.move(2, high - 2); }
  if (done) await page.getByRole('button', { name: done }).click();
  await page.waitForTimeout(400);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e?.checkVisibility(), line = root.querySelector('[data-part="act-on-many"]');
    const cut = [...root.querySelectorAll('h1, h2, p, button, caption, output')].filter(e => !e.closest('td, th') && seen(e) && e.textContent.trim()).filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth + .5 || b.bottom > innerHeight || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; });
    return { says: line?.querySelector('[data-el="said"]').textContent, menu: !!root.querySelector('[data-part="menu"]:popover-open'), cut: cut.map(e => e.textContent.trim().slice(0, 24)) };
  });
  must(is.says === says, `${name}: "${is.says}", not "${says}"`); must(is.menu === !!more, `${name}: the menu`); must(!is.cut.length, `${name}: not whole: ${is.cut.join(', ')}`);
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
const at = (wide, high, says, ask, more) => ({ wide, high, says, ask, ...more }), REST = 'Tick rows to act on them';
await Promise.all([
  sheet('phone-10', 800, [['Two rows are ticked, at 390 px', at(390, 760, '2 ticked', 'ticked=1213,1211')], ['Nothing is ticked: the line is there', at(390, 760, REST)], ['All of this page, and what can be done', at(390, 760, '25 ticked', 'ticked=page', { more: true })], ['At 1440 px: the whole page is ticked, and all 214 are on offer', at(1440, 760, '25 ticked', 'ticked=page'), true]], 'finger', 1),
  sheet('ticks-10', 1500, [['At 1440 px, some are ticked', at(1440, 760, '3 ticked', 'ticked=1213,1211,1210'), true], ['At 1024 px, all of the 214', at(1024, 760, '214 ticked', 'ticked=all'), true]], 'finger', 1),
  sheet('dense-10', 1500, [['Dense, at 1440 px', at(1440, 760, '3 ticked', 'ticked=1213,1211,1210'), true], ['Dense, at 1024 px', at(1024, 700, '25 ticked', 'ticked=page')], ['Dense, at 390 px: a reminder goes out, and the ticks are gone', at(390, 700, REST, 'ticked=1213,1211', { done: 'Remind' })]], 'dense', 2),
  sheet('before-after-10', 1500, [['Before: the work table, at 390 px', at(390, 760, undefined, 'old=1')], ['After, at 390 px', at(390, 760, '2 ticked', 'ticked=1213,1211')], ['Before, at 1024 px', at(1024, 700, undefined, 'old=1')], ['After, at 1024 px', at(1024, 700, '2 ticked', 'ticked=1213,1211')]], 'finger', 2),
]);
await browser.close();
