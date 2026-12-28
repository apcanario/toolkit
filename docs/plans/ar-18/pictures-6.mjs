#!/usr/bin/env node
// The pictures of AR-18.6 from tabs-pages.html, in rcl by day and by night: node docs/plans/ar-18/pictures-6.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// Each is the whole window, or one part of the page. The script stops when something is cut, or when a picture does not show what its name says.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** What was there before this step: the same tabs in the part `tabs`, and `pager` under the list. */
const OLD = () => {
  const root = document.getElementById('host').shadowRoot, tabs = root.getElementById('tabs'), nav = document.createElement('div'), pager = document.createElement('div');
  nav.className = 'nav'; nav.innerHTML = [...tabs.children].map(t => `<button type="button" class="tab" aria-selected="${t.getAttribute('aria-selected')}">${t.textContent}</button>`).join('');
  root.getElementById('many').replaceWith(nav);
  pager.className = 'pages'; Object.assign(pager.style, { position: 'relative', height: '60px' });
  const arrow = '<svg class="arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M23 6H1M6 1L1 6l5 5"/></svg>';
  pager.innerHTML = `<button class="icon" aria-label="Page before">${arrow}</button><output class="k">7 of 400</output><button class="icon on-of" aria-label="Page after">${arrow}</button>`;
  root.getElementById('pages').replaceWith(pager);
};
/** ask: the address; row: which tabs a person must see (their number, and the chosen one); pages: the numbers; open: the menu; of: only this element. */
async function piece({ ask, wide, high, row, pages, open, of, old }, mode, size) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2 });
  await page.goto(`file://${HERE}tabs-pages.html?size=${size}&mode=${mode}&${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200);
  if (old) await page.evaluate(OLD);
  if (open) { await page.locator('#more').click(); await page.mouse.move(wide - 5, high - 5); await page.waitForTimeout(400); }
  if (!old) {
    const is = await page.evaluate(() => {
      const root = document.getElementById('host').shadowRoot, tabs = [...root.querySelectorAll('[data-el="tab"]')].filter(t => !t.hasAttribute('data-away'));
      const out = [...root.querySelectorAll('h1, p, span, button, label, output, select, td')].filter(e => e.checkVisibility() && !e.hasAttribute('data-away') && (e.textContent.trim() || e.localName === 'button')).filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth + .5 || b.bottom > innerHeight || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; });
      return { row: `${tabs.length}, ${tabs.find(t => t.getAttribute('aria-selected') === 'true')?.textContent}`, pages: [...root.querySelectorAll('[data-el="page"], [data-el="gap"]')].filter(e => e.getClientRects().length).map(e => e.textContent).join(' '), cut: out.map(e => `${e.localName} "${e.textContent.trim().slice(0, 24)}"`) };
    });
    must(is.row === row, `${ask}, ${wide} px, ${size}: ${is.row}, not ${row}`); must(pages === undefined || is.pages === pages, `${ask}, ${wide} px, ${size}: ${is.pages}, not ${pages}`); must(!is.cut.length, `${ask}, ${wide} px, ${size}, ${mode}: not whole: ${is.cut.join(', ')}`);
  }
  const png = of ? await page.locator(of).screenshot() : await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, one under the other]. */
async function sheet(name, wide, rows, size, columns) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode, size)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 20px; } p { margin: 0 0 10px; } .whole { grid-column: 1 / -1; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, row, pages, more) => ({ wide, high, ask, row, pages, ...more }), SEVEN = '1 … 6 7 8 … 400', FIVE = '1 … 7 … 400';
const PHONE = at(390, 750, 'at=7', '3, Invoices', FIVE);
await Promise.all([
  sheet('phone-6', 800, [['At 1440 px: ten tabs, 400 pages', at(1440, 600, 'at=7', '10, Invoices', SEVEN), true], ['At 390 px', PHONE], ['The last tab is chosen, and the rest is in the menu', at(390, 560, 'tab=history', '3, History', '', { open: true })]], 'finger', 1),
  sheet('tabs-6', 1500, [['Ten tabs at 700 px', at(700, 420, 'tab=facts', '7, Facts', '', { open: true })], ['At 700 px, the last one chosen', at(700, 420, 'tab=history', '7, History', '', { open: true })], ['At 1024 px', at(1024, 600, 'at=7', '10, Invoices', SEVEN)], ['At 390 px', PHONE]], 'finger', 2),
  sheet('pages-6', 1500, [['1 page', '1', ''], ['7 pages', '7', '1 2 3 4 5 6 7', '&at=3'], ['400 pages', '400', SEVEN, '&at=7'], ['Nobody knows how many', 'open', '1 … 4 5 6 7 …', '&at=7']].flatMap(([words, list, pages, more = '']) => [[words, at(1024, 660, `list=${list}${more}`, '10, Invoices', pages, { of: '#pages' }), true]]), 'finger', 2),
  sheet('pages-6-390', 1500, [['1 page', '1', ''], ['7 pages', '7', '1 2 3 … 7', '&at=3'], ['400 pages', '400', FIVE, '&at=7'], ['Nobody knows how many', 'open', '1 … 6 7 …', '&at=7']].map(([words, list, pages, more = '']) => [words, at(390, 780, `list=${list}${more}`, '3, Invoices', pages, { of: '#pages' })]), 'finger', 2),
  sheet('dense-6', 1500, [['Dense, at 1440 px', at(1440, 440, 'at=7', '10, Invoices', SEVEN), true], ['Dense, at 1024 px', at(1024, 440, 'at=7&list=open', '10, Invoices', '1 … 4 5 6 7 …')], ['Dense, at 390 px', at(390, 540, 'at=7', '5, Invoices', SEVEN)]], 'dense', 2),
  sheet('before-after-6', 1500, [['Before: the parts tabs and pager, at 390 px', { ...PHONE, high: 860, old: true }], ['After, at 390 px', { ...PHONE, high: 860 }]], 'finger', 2),
]);
await browser.close();
