#!/usr/bin/env node
// The pictures of AR-18.15 from number-switch.html, in rcl by day and by night: node docs/plans/ar-18/pictures-15.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the form does not send what was pressed, when a wrong one is sent, and when something is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; pressed: two more boxes, and a message; wrong: 40 boxes and nobody at home, then sent. */
async function piece({ ask = '', wide, high, pressed, wrong }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`, old = /old/.test(ask);
  await page.goto(`file://${HERE}number-switch.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready);
  const told = () => page.locator('#told').evaluate(e => [...e.children].map(c => c.textContent).join(' ')), start = 'boxes 3 load 2.5 ref Mill Bakery home yes';
  must(await told() === start, `${name}: the form begins with ${await told()}`);
  if (pressed) { for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'One box more' }).click(); await page.getByText('Send me a message').click(); must(await told() === 'boxes 5 load 2.5 ref Mill Bakery home yes message yes', `${name}: the form would send ${await told()}`); }
  if (wrong) {
    await page.locator('#boxes').fill('40'); await page.getByText('Someone is at home').click(); await page.getByRole('button', { name: 'Send the boxes' }).click();
    must(await page.getByText('Repair this, then send it again').isVisible() && !await page.getByText('Sent.').isVisible(), `${name}: a wrong form is sent`);
    must(await page.getByText('Write a whole number, 1 to 12').isVisible(), `${name}: no error at the number`); must(await page.locator('[data-el="error"]', { hasText: 'Someone must be there to sign' }).isVisible(), `${name}: no error at the switch`);
  }
  await page.mouse.move(0, 0); await page.waitForTimeout(1000); // the switch has come to rest
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('#order .d-field *')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.left < 0 || b.right > innerWidth || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'); }).map(e => e.outerHTML.slice(0, 80)));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  must(old || await page.getByRole('switch').count() === 3, `${name}: no switches`);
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
  sheet('phone-15', 800, [['Before: a number is typed, and a setting is a box to tick', at(390, 600, 'old=1')], ['After: minus and plus, and a switch. Plus was pressed two times, and the message turned on', at(390, 600, '', { pressed: true })], ['Sent with 40 boxes and nobody at home: nothing goes out', at(390, 600, '', { wrong: true })]], 1),
  sheet('desktop-15', 1500, [['Before, at 1440 px', at(1440, 600, 'old=1'), true], ['After, at 1440 px: plus was pressed two times, and the message turned on', at(1440, 600, '', { pressed: true }), true], ['At 1024 px, dense: sent with 40 boxes and nobody at home', at(1024, 480, 'size=dense', { wrong: true })], ['At 1024 px, from right to left, with the colour taken out', at(1024, 480, 'dir=rtl&grey=1', { wrong: true })]], 1),
]);
await browser.close();
