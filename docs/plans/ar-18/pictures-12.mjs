#!/usr/bin/env node
// The pictures of AR-18.12 from state.html, in rcl by day and by night: node docs/plans/ar-18/pictures-12.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when a state is cut, has no sign, or does not stand in the window; and when the press on "Mark as paid" does not change it.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; own: the record alone and not the page; paid: the first row is marked as paid. */
async function piece({ ask = '', wide, high, own, paid }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  await page.goto(`file://${HERE}state.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200);
  if (paid) { await page.getByRole('button', { name: 'Actions for Mill Bakery' }).click(); await page.getByRole('menuitem', { name: 'Mark as paid' }).click(); await page.waitForTimeout(300); must(await page.locator('#told').textContent() === 'Invoice 1042: paid', `${name}: nobody hears it`); await page.mouse.move(2, high - 2); }
  const bad = await page.evaluate(old => {
    const root = document.getElementById('host').shadowRoot, wide = innerWidth;
    return [...root.querySelectorAll('[data-part="state"]')].filter(e => { const b = e.getBoundingClientRect(), sign = getComputedStyle(e, '::before'); return b.left < 0 || b.right > wide || e.scrollWidth > e.clientWidth + 1 || !old && (sign.width !== '16px' || sign.clipPath === 'none'); }).map(e => e.textContent);
  }, /old/.test(ask));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  const png = await (own ? page.screenshot({ fullPage: true, clip: await page.locator('.one-of').evaluate(e => { const b = e.getBoundingClientRect(); return { x: 0, y: b.y - 16, width: innerWidth, height: b.height + 32 }; }) }) : page.screenshot()); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows, columns) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 20px; } p { margin: 0 0 10px; } .whole { grid-column: 1 / -1; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more });
await Promise.all([
  sheet('phone-12', 800, [['Before, at 390 px: the word alone', at(390, 660, 'old=1')], ['After', at(390, 660)], ['After, with the colour taken out', at(390, 660, 'grey=1')], ['The record, and the six kinds', at(390, 660, '', { own: true })]], 1),
  sheet('desktop-12', 1500, [['At 1440 px', at(1440, 760), true], ['At 1024 px, dense', at(1024, 520, 'size=dense'), true]], 1),
  sheet('before-after-12', 1500, [['Before, at 1440 px', at(1440, 700, 'old=1'), true], ['After, at 1440 px', at(1440, 700), true]], 1),
  sheet('more-12', 1500, [['Mill Bakery was marked as paid', at(390, 660, '', { paid: true })], ['From right to left', at(390, 660, 'dir=rtl')]], 2),
]);
await browser.close();
