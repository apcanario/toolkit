#!/usr/bin/env node
// The pictures of AR-18.14 from right-field.html, in rcl by day and by night: node docs/plans/ar-18/pictures-14.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when a menu does not begin at the mouse or is not whole in the window, when the app does not hear the row, and when a field is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
// a mouse in the picture: the menu alone does not say where the press was
const MOUSE = (x, y) => { const el = document.body.appendChild(document.createElement('div')); el.popover = 'manual'; el.style.cssText = `position:fixed;inset:auto;left:${x}px;top:${y}px;margin:0;border:0;padding:0;background:none;overflow:visible;pointer-events:none`; el.innerHTML = '<svg width="18" height="24" viewBox="0 0 18 24"><path d="M1 1v18l4.500-4 3 7 3-1.300-3-6.700H15z" fill="#000" stroke="#fff" stroke-width="1.500"/></svg>'; el.showPopover(); };
/** ask: the address; high: the window; click: [words, from its left]: a right click there; part: this element alone, and `more` px under it; seen: the password; wrong: a weight that is no number. */
async function piece({ ask = '', wide, high, click, part, more = 0, seen, wrong }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`, old = /old/.test(ask);
  await page.goto(`file://${HERE}right-field.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready);
  if (seen) { await page.getByRole('button', { name: 'Show the password' }).click(); must(await page.locator('#secret').getAttribute('type') === 'text', `${name}: the password is not seen`); }
  if (wrong) { await page.locator('#mass').fill('two'); await page.locator('#cost').focus(); must(await page.getByText('Write a weight, as 2.5').isVisible(), `${name}: no error`); await page.locator('#cost').blur(); }
  if (click) {
    const b = await page.getByText(click[0], { exact: true }).boundingBox(), x = Math.round(b.x + click[1]), y = Math.round(b.y + b.height / 2), menu = page.locator('[popover]:popover-open');
    await page.mouse.click(x, y, { button: 'right' }); await page.waitForTimeout(400);
    if (old) must(await menu.count() === 0, `${name}: a menu before this step`);
    else {
      const m = await menu.boundingBox(), begins = /rtl/.test(ask) ? m.x + m.width : m.x;
      must(Math.abs(begins - x) < 2 || m.x + m.width > wide - 10, `${name}: the menu is not at the mouse`); must(m.y >= y || m.y + m.height <= y, `${name}: the menu lies on the point`); must(m.x >= 0 && m.y >= 0 && m.x + m.width <= wide && m.y + m.height <= high, `${name}: the menu is cut`);
      await menu.getByRole('menuitem', { name: 'Open' }).click(); must(/: Open$/.test(await page.locator('#told').textContent()), `${name}: the app hears nothing`); await page.locator('#told').evaluate(e => { e.textContent = ''; }); await page.mouse.click(x, y, { button: 'right' }); await page.waitForTimeout(400);
    }
    await page.evaluate(`(${MOUSE})(${x}, ${y})`);
  }
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('[data-part="field-extras"], [data-part="field-extras"] > *, [data-el="thing"].d-thing > *')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.left < 0 || b.right > innerWidth || e.scrollWidth > e.clientWidth + 1); }).map(e => e.outerHTML.slice(0, 80)));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  const clip = part && await page.locator(part).evaluate((e, more) => { const b = e.getBoundingClientRect(); return { x: 0, y: b.y + scrollY - 16, width: innerWidth, height: b.height + 32 + more }; }, more);
  const png = await page.screenshot(clip ? { fullPage: true, clip } : {}); await page.close();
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
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), ROW = ['Mill Bakery', 60], FILE = ['Photo of the pallet', 90];
await Promise.all([
  sheet('phone-14', 800, [['Before: a hold or a right click on a row does nothing', at(390, 560, 'old=1', { click: ROW })], ['After: the menu of the row, at that place', at(390, 560, '', { click: ROW })], ['Before: the unit is in the label alone', at(390, 700, 'old=1', { part: '#parcel' })], ['After: the unit in the line, and an eye for the password', at(390, 700, '', { part: '#parcel' })], ['The password is seen, and a weight is wrong', at(390, 700, '', { part: '#parcel', seen: true, wrong: true })]], 1),
  sheet('desktop-14', 1500, [['At 1440 px: a right click on Mill Bakery', at(1440, 700, '', { click: ROW }), true], ['At 1024 px, dense: a right click on a file; the password is seen', at(1024, 560, 'size=dense', { click: FILE, seen: true }), true]], 1),
  sheet('before-after-14', 1500, [['Before, at 1440 px: a right click brings the menu of the browser, and the fields are plain', at(1440, 700, 'old=1', { click: ROW }), true], ['After, at 1440 px', at(1440, 700, '', { click: ROW }), true]], 1),
  sheet('more-14', 1500, [['With the colour taken out', at(390, 700, 'grey=1', { part: '#parcel', seen: true, wrong: true })], ['From right to left', at(390, 700, 'dir=rtl', { part: '#parcel', seen: true })], ['A file in a list', at(390, 1500, '', { click: FILE, part: 'section[aria-labelledby="also"]', more: 110 })], ['Dense', at(390, 700, 'size=dense', { part: '#parcel' })]], 2),
]);
await browser.close();
