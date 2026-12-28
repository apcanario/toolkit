#!/usr/bin/env node
// The pictures of AR-18.11 from table-facts.html, in rcl by day and by night: node docs/plans/ar-18/pictures-11.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each is the whole window. The script stops when a word beside the table is cut, or when a picture does not show what its name says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; shows: what a person must see; part: the picture is of this alone; open: a press on this tool. */
async function piece({ ask = '', wide, high, shows, part, open }, mode, size) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${size}, ${mode}`;
  await page.goto(`file://${HERE}table-facts.html?size=${size}&mode=${mode}&${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
  if (open) { await page.getByRole('button', { name: open, exact: true }).click(); await page.mouse.move(2, high - 2); await page.waitForTimeout(400); }
  const is = await page.evaluate(part => {
    const root = document.getElementById('host').shadowRoot, seen = e => e?.checkVisibility(), has = [], box = e => e.getBoundingClientRect();
    for (const [n, s] of Object.entries({ bar: '#bar', filters: '#tags > *', all: '[data-el="all-off"]', more: '[data-el="more"]', rows: '#rows tr', none: '[data-el="none"]', facts: '#facts dl', box: '#filters:popover-open', menu: '#bar-rest:popover-open' })) if (seen(root.querySelector(s))) has.push(n);
    const words = [...(part ? root.querySelector(part) : root).querySelectorAll('h1, h2, p, button, dt, dd, legend, label')].filter(e => !e.closest('td, th') && seen(e) && e.textContent.trim());
    const cut = words.filter(e => { const b = box(e); return b.left < 0 || b.right > innerWidth + .5 || b.bottom > innerHeight && !part || e.scrollWidth > e.clientWidth + 1; });
    return { shows: has.join(' '), cut: cut.map(e => e.textContent.trim().slice(0, 24)) };
  }, part);
  must(is.shows === shows, `${name}: ${is.shows}, not ${shows}`); must(!is.cut.length, `${name}: not whole: ${is.cut.join(', ')}`);
  const png = await (part ? page.locator(part).screenshot() : page.screenshot()); await page.close();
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
const at = (wide, high, shows, ask, more) => ({ wide, high, shows, ask, ...more }), ALL = 'bar filters all more rows facts', WIDE = 'bar filters all rows facts';
await Promise.all([
  sheet('phone-11', 800, [['At 390 px: the bar, the table, one invoice', at(390, 1130, ALL)], ['The filters', at(390, 560, `${ALL} box`, '', { open: 'Filters', part: '#list' })], ['Nothing is like this', at(390, 1000, 'bar filters all more none facts', 'q=zz', { part: '#list' })], ['At 1440 px', at(1440, 900, WIDE), true]], 'finger', 1),
  sheet('desktop-11', 1500, [['At 1440 px', at(1440, 900, WIDE), true], ['At 1024 px', at(1024, 900, WIDE), true]], 'finger', 1),
  sheet('dense-11', 1500, [['Dense, at 1440 px, the names at the side', at(1440, 760, WIDE, 'names=side&open=1229'), true], ['Dense, at 1440 px', at(1440, 760, WIDE), true], ['Dense, at 1024 px', at(1024, 760, WIDE)], ['Dense, at 390 px, the names at the side', at(390, 1000, ALL, 'names=side')]], 'dense', 1),
  sheet('before-after-11', 1500, [['Before: search and row, at 390 px', at(390, 1130, 'rows', 'old=1')], ['After, at 390 px', at(390, 1130, ALL)], ['Before, at 1024 px', at(1024, 900, 'rows', 'old=1')], ['After, at 1024 px', at(1024, 900, WIDE)]], 'finger', 2),
]);
await browser.close();
