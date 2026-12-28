#!/usr/bin/env node
// The pictures of AR-18.34 from levels-rules.html, in rcl by day and by night, and one of each other theme: node docs/plans/ar-18/pictures-34.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when the page is wider than the window, when other rows are in view than the title says, when the list and the sentence do not say the same, and when a letter is smaller than 14 px.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window, 0 for all of the page; rows: how many rows of the table one sees; found: how many invoices; to: the part that is scrolled to the top. */
async function piece({ ask = '', wide, high, rows, found, to }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high || 900 }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}levels-rules.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  await page.waitForTimeout(1100);
  if (to) await page.evaluate(id => { const r = document.getElementById('host').shadowRoot.getElementById(id).getBoundingClientRect(); scrollTo(0, r.top - 16); }, to);
  await page.evaluate(() => document.getElementById('host').shadowRoot.activeElement?.blur()); // the arrow in the address is a press, and no focus
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, seen = e => e.getClientRects().length > 0, texts = [...root.querySelectorAll('main *')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
    return { rows: [...root.querySelectorAll('tbody tr')].filter(seen).length, found: [...root.querySelectorAll('#found li')].filter(seen).length, small: texts.map(e => [parseFloat(getComputedStyle(e).fontSize), e.textContent.trim().slice(0, 30)]).filter(([n]) => n < 14), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.fits, `${name}: the page is wider than the window`); must(!is.small.length, `${name}: letters under 14 px: ${JSON.stringify(is.small[0])}`); if (rows !== undefined) must(is.rows === rows, `${name}: ${is.rows} rows, not ${rows}`); if (found !== undefined) must(is.found === found, `${name}: ${is.found} invoices, not ${found}`);
  const png = await page.screenshot({ fullPage: !high }); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all((what.looks ? what.looks.map(l => piece({ ...what, ask: `${what.ask}&look=${l}` }, 'light')) : ['light', 'dark'].map(mode => piece(what, mode))))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px; } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more });
await sheet('phone-34', 800, [['Before, at 390 px: a flat list, and nobody sees what Kitchen is made of', at(390, 760, 'old=1')], ['After: the sums first', at(390, 760, 'open=', { rows: 4 })], ['Kitchen and Flour are open: a line leads down from each', at(390, 700, '', { rows: 8, to: 'costs' })], ['What is in Vans is on its way', at(390, 480, 'open=vans&late=wait', { rows: 4, to: 'costs' })], ['It did not come: the row is closed, and a press asks again', at(390, 480, 'open=vans&late=fault', { rows: 4, to: 'costs' })], ['The rules, and the same in one sentence', at(390, 1080, '', { found: 4, to: 'rules' })], ['With no rule', at(390, 620, 'rules=none', { found: 7, to: 'rules' })], ['From right to left', at(390, 700, 'dir=rtl', { rows: 8, to: 'costs' })], ['The rules from right to left', at(390, 620, 'dir=rtl&open=', { to: 'rules' })]]);
await sheet('desktop-34', 1500, [['Before, at 1440 px', at(1440, 620, 'old=1'), true], ['After, at 1440 px, for a mouse', at(1440, 660, 'size=dense&open=kitchen,flour,vans', { rows: 10, found: 4 }), true], ['At 1024 px, for a finger', at(1024, 0, '', { rows: 8, found: 4 })]]);
await sheet('themes-34', 1500, [['The same page in esc, portfolio and grv: 1440 px', { ...at(1440, 640, 'size=dense', { rows: 8, found: 4 }), looks: ['esc', 'portfolio', 'grv'] }, true], ['390 px', { ...at(390, 0, '', { rows: 8, found: 4 }), looks: ['esc', 'portfolio', 'grv'] }]]);
await browser.close();
