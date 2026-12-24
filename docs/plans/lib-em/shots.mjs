#!/usr/bin/env node
// Pictures of the page: each look with its ten parts, day and night, side by side. One file for each look.
//   node docs/plans/lib-em/shots.mjs <folder> [look...]      VERIFY_CHROMIUM: another Chromium
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const [out, ...only] = process.argv.slice(2), PAGE = new URL('ten.html', import.meta.url).href;
if (!out) { console.error('usage: node docs/plans/lib-em/shots.mjs <folder> [look...]'); process.exit(2); }
mkdirSync(out, { recursive: true });
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const first = await browser.newPage(); await first.goto(PAGE);
const looks = only.length ? only : await first.evaluate(() => [...document.querySelectorAll('#look option')].map(o => o.value).filter(Boolean));
await first.close();
await Promise.all([0, 1, 2, 3].map(async () => {
  const page = await browser.newPage({ viewport: { width: 1480, height: 900 }, deviceScaleFactor: 1 });
  for (let look = looks.shift(); look; look = looks.shift()) {
    for (const mode of ['light', 'dark']) {
      await page.goto('about:blank'); await page.goto(`${PAGE}#look=${look}&mode=${mode}&at=2.8`);
      // four columns: the parts of one look on one screen; and some states that nobody sees at rest
      await page.addStyleTag({ content: 'header { display: none } main { grid-template-columns: repeat(4, 345px) !important; grid-auto-flow: dense } figure:has([data-of="bands"]) { grid-row: span 3 } figure:has([data-of="grouped-list"]) { grid-row: span 2 } figure:has([data-of="breath-ring"]) { grid-row: span 2 }' });
      await page.evaluate(() => { const at = (part, el) => document.querySelector(`[data-of="${part}"]`).shadowRoot.querySelectorAll(`[data-el="${el}"]`); at('bands', 'field')[3].dataset.hit = 'hand'; at('bands', 'field')[5].dataset.hit = 'app'; at('bands', 'field')[7].dataset.down = ''; at('slider-ticks', 'slider')[0].dataset.held = ''; });
      await page.waitForTimeout(900);
      await page.screenshot({ path: join(out, `${look}-${mode}.png`), fullPage: true });
    }
  }
  await page.close();
}));
await browser.close();
