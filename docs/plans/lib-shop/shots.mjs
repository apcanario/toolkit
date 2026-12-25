#!/usr/bin/env node
// Pictures of the page. With no name: the contact sheet, both parts in all looks, day beside night: contact.jpg. With "sheets": the open sheet of each look, sheets.jpg.
//   node docs/plans/lib-shop/shots.mjs <file.jpg> [sheets] [look...]      VERIFY_CHROMIUM: another Chromium
import { chromium } from '@playwright/test';

const [out, ...rest] = process.argv.slice(2), sheets = rest[0] === 'sheets', only = sheets ? rest.slice(1) : rest, PAGE = new URL('shop.html', import.meta.url).href;
if (!out) { console.error('usage: node docs/plans/lib-shop/shots.mjs <file.jpg> [sheets] [look...]'); process.exit(2); }
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const first = await browser.newPage(); await first.goto(PAGE);
const looks = only.length ? only : await first.evaluate(() => Object.keys(JSON.parse(document.getElementById('data').textContent).looks));
await first.close();
const modes = ['light', 'dark'], cells = await Promise.all(modes.map(async mode => {
  const made = [], page = await browser.newPage({ viewport: { width: sheets ? 360 : 372, height: sheets ? 640 : 900 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' });
  for (const look of looks) {
    await page.goto('about:blank'); await page.goto(`${PAGE}#look=${look}&mode=${mode}`);
    await page.evaluate(() => document.fonts.ready);
    if (sheets) { await page.locator('.host[data-of="gallery"] [data-el="more"]').click(); await page.waitForTimeout(1200); }
    else await page.addStyleTag({ content: 'header, figcaption { display: none } main { gap: 10px !important; padding: 0 !important } body { padding: 10px !important }' });
    made.push({ look, mode, png: (await page.screenshot(sheets ? {} : { clip: { x: 0, y: 0, width: 372, height: await page.evaluate(() => Math.ceil(document.querySelector('main').getBoundingClientRect().bottom) + 10) } })).toString('base64') });
  }
  return made;
}));
// five looks in a row, each with its day and its night
const page = await browser.newPage({ viewport: { width: 5 * 2 * 190 + 100, height: 900 }, deviceScaleFactor: 1.6 });
await page.setContent(`<style>body { margin: 0; padding: 16px; background: #8f8f8f; font: 600 13px system-ui, sans-serif; display: grid; grid-template-columns: repeat(${Math.min(5, looks.length)}, max-content); gap: 16px 14px; width: max-content } figure { margin: 0 } div { display: flex; gap: 3px } img { width: 184px; display: block }</style>${looks.map((look, i) => `<figure><figcaption>${look}</figcaption><div>${cells.map(c => `<img src="data:image/png;base64,${c[i].png}">`).join('')}</div></figure>`).join('')}`);
await page.locator('body').screenshot({ path: out, type: 'jpeg', quality: 82 });
await browser.close();
