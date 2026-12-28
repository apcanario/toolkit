#!/usr/bin/env node
// The pictures of AR-18.16 from choice-tags.html, in rcl by day and by night: node docs/plans/ar-18/pictures-16.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the form does not send what was pressed, when a wrong one is sent, and when something is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; pressed: two more stops by key, the last one away with Backspace and one more, evening, and the ladder; list: the list is open; wrong: no stop is left, then sent. */
async function piece({ ask = '', wide, high, pressed, list, wrong }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`, old = /old/.test(ask);
  await page.goto(`file://${HERE}choice-tags.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready);
  const told = () => page.locator('#told').evaluate(e => [...e.children].map(c => c.textContent).join(' ')), keys = async (...all) => { for (const key of all) await page.keyboard.press(key); }, begin = `stops harbour-school stops mill-bakery${old ? '' : ' time noon with cart'}`;
  must(await told() === begin, `${name}: the form begins with ${await told()}`);
  if (pressed) {
    await page.locator('#stops').focus(); await page.keyboard.type('west'); await keys('ArrowDown', 'Enter'); await page.keyboard.type('stat'); await keys('ArrowDown', 'Enter', 'Escape');
    if (!old) { await keys('Backspace', 'Backspace'); must(!/west/.test(await told()), `${name}: Backspace left the last tag`); } // the first one takes the letters
    await page.getByRole('radio', { name: 'Evening' }).click(); await page.getByRole('button', { name: 'Ladder' }).click();
    const want = old ? 'stops harbour-school stops mill-bakery stops west-library stops station-theatre' : 'stops harbour-school stops mill-bakery stops station-theatre time evening with ladder with cart'; must(await told() === want, `${name}: the form would send ${await told()}`);
  }
  if (list) { await page.locator('#stops').click(); await keys('ArrowDown', 'ArrowDown'); }
  if (wrong) {
    await page.locator('#stops').focus(); await keys('Backspace', 'Backspace'); await page.getByRole('button', { name: 'Send the round' }).click();
    must(await page.getByText('Repair this, then send it again').isVisible() && !await page.getByText('Sent.').isVisible(), `${name}: a wrong form is sent`); must(await page.locator('[data-el="error"]').isVisible(), `${name}: no error at the field`);
  }
  await page.mouse.move(0, 0); await page.waitForTimeout(500); // the list has come to rest
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('#order .d-field *, #order .query *')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 1 && !e.closest('[data-el="list"]') && (b.left < 0 || b.right > innerWidth || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'); }).map(e => e.outerHTML.slice(0, 80)));
  must(old || !bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  const png = await page.screenshot({ fullPage: true }); await page.close();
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
  sheet('phone-16', 800, [['Before: a number in the field and the names under it. The two choices send nothing', at(390, 600, 'old=1', { pressed: true })], ['After: the stops are tags in the field, and the choices are in the form', at(390, 600, '', { pressed: true })], ['The list is open, under the whole field', at(390, 760, '', { list: true })], ['Sent with no stop: nothing goes out', at(390, 600, '', { wrong: true })]], 1),
  sheet('desktop-16', 1500, [['Before, at 1440 px', at(1440, 480, 'old=1', { pressed: true }), true], ['After, at 1440 px: two stops more by key, the last one away with Backspace, evening, and the ladder', at(1440, 480, '', { pressed: true }), true], ['At 1024 px, dense, with the list open', at(1024, 480, 'size=dense', { list: true })], ['At 1024 px, from right to left, with the colour taken out', at(1024, 480, 'dir=rtl&grey=1', { pressed: true })]], 1),
]);
await browser.close();
