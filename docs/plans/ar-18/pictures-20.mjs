#!/usr/bin/env node
// The pictures of AR-18.20 from order-steps.html, in rcl by day and by night: node docs/plans/ar-18/pictures-20.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the form goes on with a wrong answer, when a step or the focus is not where it should be, and when something is cut.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; more: the box of the actions is open; wrong: the first step was sent empty; by: the first step is filled in by key alone; stairs: the list of the steps is open; mend: an answer in the second step is wrong, and one is back at the first; sent: the last step was sent. */
async function piece({ ask = '', wide, high, more, wrong, by, stairs, mend, sent }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`, press = async (...all) => { for (const key of all) await page.keyboard.press(key); };
  await page.goto(`file://${HERE}order-steps.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(100);
  const focus = () => page.evaluate(() => { const e = document.getElementById('host').shadowRoot.activeElement; return e?.id || e?.dataset.el || ''; }), now = () => page.locator('[data-el="go"][aria-current]').getAttribute('value');
  if (wrong || by) { await page.locator('#firm').focus(); if (by) await page.keyboard.type('Mill Bakery'); await press('Enter'); must(await focus() === (by ? 'title' : 'errors') && await now() === (by ? 'delivery' : 'customer'), `${name}: the step or the focus is wrong`); }
  if (mend) { await page.locator('[data-el="go"][value="delivery"]').click(); await page.locator('#street').fill(''); await page.locator('[data-el="go"][value="customer"]').click(); must(await page.locator('#stairs > li >> nth=1').getAttribute('data-is') === 'wrong', `${name}: the wrong step is not told`); }
  if (sent) { await page.locator('[data-el="ahead"]').focus(); await press('Enter'); must(/^sent: Mill Bakery, Quay 7, Porto, 40, desk@mill.example/.test(await page.locator('#told').textContent()), `${name}: not all answers went out`); }
  if (more) await page.locator('.d-others').click(); if (stairs) await page.locator('.d-stage').click();
  await page.mouse.move(0, 0); await page.waitForTimeout(400);
  const bad = await page.evaluate(() => [...document.getElementById('host').shadowRoot.querySelectorAll('.d-masthead *, .d-staged *')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 1 && (b.left < 0 || b.right > innerWidth || !e.matches('input, .d-list, .d-list *') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'); }).map(e => e.outerHTML.slice(0, 90)));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  const png = await page.screenshot(); await page.close();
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
  sheet('phone-20', 800, [['Before: five buttons, and one long form', at(390, 1230, 'old=1')], ['After: one loud button with the others behind “More”, and one step at a time', at(390, 720, '')], ['Next with nothing filled in: the list says what is missing, and the step stays', at(390, 800, '', { wrong: true })], ['The other actions, and where one is after a step by key', at(390, 740, '', { by: true, more: true })], ['The list of the steps', at(390, 640, 'step=3', { stairs: true })]], 1),
  sheet('desktop-20', 1500, [['Before, at 1440 px', at(1440, 760, 'old=1'), true], ['After, at 1440 px: the third of four steps', at(1440, 540, 'step=3'), true], ['At 1024 px, dense: the last step shows all of it, and it was sent', at(1024, 560, 'step=4&size=dense', { sent: true })], ['At 1024 px, from right to left, with the colour taken out: the second step must be repaired', at(1024, 560, 'step=4&dir=rtl&grey=1', { mend: true })]], 1),
]);
await browser.close();
