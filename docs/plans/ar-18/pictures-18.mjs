#!/usr/bin/env node
// The pictures of AR-18.18 from from-to.html, in rcl by day and by night: node docs/plans/ar-18/pictures-18.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the form does not send what was pressed, when a wrong one is sent, and when something is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; keys: 21 to 24 December and 25 to 80 euros, all by key; open: the calendar with the first day picked and the arrows on the way; meet: the lower thumb is dragged past the other; wrong: a last day before the first, then sent. */
async function piece({ ask = '', wide, high, keys, open, meet, wrong }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`, press = async (...all) => { for (const key of all) await page.keyboard.press(key); };
  await page.goto(`file://${HERE}from-to.html?today=2026-12-28&mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready);
  const told = () => page.locator('#told').evaluate(e => [...e.children].map(c => c.textContent).join(' ')), is = async (from, to, low, high) => { const want = `from ${from} to ${to} price-low ${low} price-high ${high}`; must(await told() === want, `${name}: the form has ${await told()}, and not ${want}`); };
  await is('2026-12-07', '2026-12-18', 10, 50);
  if (keys) {
    await page.locator('.d-cal').focus(); await press('Enter', 'ArrowDown', 'ArrowDown', 'Enter', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'Enter'); await is('2026-12-21', '2026-12-24', 10, 50); must(!await page.locator('.d-days:popover-open').count(), `${name}: the calendar stays open`);
    await page.locator('#price-low').focus(); for (let i = 0; i < 15; i++) await press('ArrowRight'); await press('Tab'); for (let i = 0; i < 30; i++) await press('ArrowRight'); await is('2026-12-21', '2026-12-24', 25, 80);
  }
  if (meet) { const r = await page.locator('.d-track').boundingBox(), x = share => r.x + 11 + (r.width - 22) * share, y = r.y + r.height / 2; await page.mouse.move(x(.1), y); await page.mouse.down(); await page.mouse.move(x(.4), y); await page.mouse.move(x(.9), y); await page.mouse.up(); await is('2026-12-07', '2026-12-18', 50, 50); }
  if (open) { await page.locator('.d-cal').focus(); await press('Enter', 'ArrowDown', 'Enter', 'ArrowDown', 'ArrowRight', 'ArrowRight'); must(await page.locator('.d-days').isVisible(), `${name}: no calendar`); await is('2026-12-07', '2026-12-18', 10, 50); }
  if (wrong) { await page.locator('#to').fill('2026-12-01'); await page.getByRole('button', { name: 'Make the report' }).click(); must(await page.getByText('Repair this, then send it again').isVisible() && !await page.getByText('Sent.').isVisible(), `${name}: a wrong form is sent`); must(await page.locator('[data-el="error"]', { hasText: 'Write the first day or a later one' }).isVisible(), `${name}: no error at the last day`); }
  if (!meet) await page.mouse.move(0, 0); await page.waitForTimeout(500);
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('.d-span *, .d-reach *')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 1 && (b.left < 0 || b.right > innerWidth || e.localName !== 'input' && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'); }).map(e => e.outerHTML.slice(0, 80)));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  const png = await page.screenshot(open ? {} : { fullPage: true }); await page.close(); // a box that hangs has its place in the window, and a picture of a longer page would move it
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
  sheet('phone-18', 800, [['Before: two date fields, and two sliders that can cross', at(390, 640, 'old=1')], ['After: one calendar for both days. The 14th was picked, and the arrows are on the way to the last day', at(390, 640, '', { open: true })], ['Days and prices set by key alone', at(390, 640, '', { keys: true })], ['The lower price was dragged past the other: it stops there', at(390, 640, '', { meet: true })], ['Sent with a last day before the first: nothing goes out', at(390, 640, '', { wrong: true })]], 1),
  sheet('desktop-18', 1500, [['Before, at 1440 px', at(1440, 480, 'old=1'), true], ['After, at 1440 px, dense: the calendar is open', at(1440, 480, 'size=dense', { open: true }), true], ['At 1024 px: the words and the first day of the week (Sunday) that an app in Portuguese gives', at(1024, 600, 'words=pt', { open: true })], ['At 1024 px, from right to left, with the colour taken out', at(1024, 600, 'dir=rtl&grey=1&size=dense', { open: true })], ['At 1024 px, dense: sent with a last day before the first', at(1024, 480, 'size=dense', { wrong: true })]], 1),
]);
await browser.close();
