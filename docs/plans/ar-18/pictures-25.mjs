#!/usr/bin/env node
// The pictures of AR-18.25 from numbers-history.html, in rcl by day and by night: node docs/plans/ar-18/pictures-25.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when something is cut or goes to the side, when a sign is not there, and when a press on "Show earlier" does not bring the first days, with the focus on the first event that came.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; part: this part of the page alone; press: "Show earlier" by key, and what then has the focus. */
async function piece({ ask = '', wide, high, part, press }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 }), name = `${ask}, ${wide} px, ${mode}`;
  await page.goto(`file://${HERE}numbers-history.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200);
  if (press) {
    await page.locator('#more').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(1400);
    must((await page.evaluate(() => document.getElementById('host').shadowRoot.activeElement?.textContent) ?? '').includes(press), `${name}: the focus is not where it should be`);
  }
  const bad = await page.evaluate(old => {
    const root = document.getElementById('host').shadowRoot, seen = [...root.querySelectorAll('[data-el]')].filter(e => e.checkVisibility() && e.dataset.el !== 'said');
    return [...seen.filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth || e.scrollWidth > e.clientWidth + 1 && e.localName !== 'span'; }), ...old ? [] : [...root.querySelectorAll('[data-el="trend"], [data-el="what"]')].filter(e => getComputedStyle(e, '::before').width !== '14px')].map(e => `${e.dataset.el} ${e.textContent.slice(0, 30)}`);
  }, /old/.test(ask));
  must(!bad.length, `${name}: not whole: ${bad.join(', ')}`); must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the page goes to the side`);
  const clip = part && await page.locator(part).evaluate(e => { const b = e.getBoundingClientRect(); return { x: 0, y: b.y + scrollY - 16, width: innerWidth, height: b.height + 32 }; }), png = await page.screenshot(part ? { fullPage: true, clip } : {});
  must(part || await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), `${name}: the window is too low for all of it`);
  await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px; } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more });
await Promise.all([
  sheet('phone-25', 800, [['Before, at 390 px', at(390, 860, 'old=1')], ['After', at(390, 970)], ['The numbers are on their way', at(390, 700, 'late=1', { part: '#band' })],
    ['A press on "Show earlier" by key: the first one that came has the focus', at(390, 700, '', { part: '#past', press: 'changed the day of payment' })], ['They did not come', at(390, 700, 'bad=1', { part: '#past', press: 'Show earlier' })], ['With the colour taken out', at(390, 970, 'grey=1')]]),
  sheet('desktop-25', 1500, [['Before, at 1440 px', at(1440, 540, 'old=1'), true], ['After, at 1440 px', at(1440, 680), true], ['At 1024 px', at(1024, 720), true], ['At 1024 px, dense', at(1024, 530, 'size=dense'), true]]),
]);
await browser.close();
