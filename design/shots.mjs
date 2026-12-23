// The pictures of directions.py. node design/shots.mjs <out>: it reads report.json and live.html, and writes
//   pictures/<letter>/parts-<width>-<mode>.png    the parts alone, for lock.py: check.py compares the product with them
//   <letter>.png, <letter>-wide.png               one look: on a phone, light beside dark, with its sheet and its note open; and on a wide screen
//   overview.png                                  the looks beside each other, part for part
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { GRID, openLayer, openParts, TALL } from './parts.mjs';
import { partName, PHONE, SHOT, THEMES, WIDTHS } from './screens.mjs';

const out = process.argv[2], file = join(out, 'live.html'), report = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'));
const letters = Object.keys(report.directions), shown = letters.filter(l => report.directions[l].drawn), ready = {};
const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined });
const uri = png => `data:image/png;base64,${png.toString('base64')}`, esc = t => t.replace(/[&<]/g, c => ({ '&': '&amp;', '<': '&lt;' })[c]);

async function look(l) {
  const own = join(out, 'pictures', l), page = await browser.newPage(PHONE);
  mkdirSync(own, { recursive: true });
  ready[l] = {};
  for (const mode of THEMES) {
    for (const width of WIDTHS) {
      await openParts(page, file, { look: l, mode, width, height: TALL, picture: 'parts' });
      await page.locator(GRID).screenshot({ ...SHOT, path: join(own, partName(width, mode)) });
      await page.evaluate(() => { document.documentElement.dataset.picture = 'named'; });
      ready[l][`${width} ${mode}`] = uri(await page.locator(GRID).screenshot(SHOT));
    }
    for (const part of ['sheet', 'toast']) {
      await openParts(page, file, { look: l, mode, picture: 'named' });
      await openLayer(page, part);
      ready[l][`${part} ${mode}`] = uri(await page.screenshot(SHOT));
    }
  }
  await page.close();
}
await Promise.all(shown.map(look));

// the frame of the pictures is the tool's own: neutral, so that it belongs to no direction
const CSS = `* { box-sizing: border-box; margin: 0 } body { background: #ececec; color: #171717; font: 500 17px/1.4 system-ui, sans-serif; padding: 20px }
  header { padding-bottom: 16px } header b { font-size: 44px; line-height: 1; margin-inline-end: 12px } small { display: block; font-size: 16px; font-weight: 400 }
  img { display: block; width: 100% } .row { display: grid; gap: 20px; align-items: start } .row > div { padding: 16px; background: #ececec } .row > .dark { background: #191919 } .row > .bare { padding: 0 } .none { font-size: 20px }`;
const head = l => `<header><b>${l}</b>${esc(report.directions[l].name)}<small>${esc(report.directions[l].idea)}</small></header>`;
const box = (l, key, bare = '') => `<div class="${key.split(' ')[1]} ${bare}"><img src="${ready[l][key]}"></div>`;
async function sheet(name, columns, wide, body, deviceScaleFactor) {
  const page = await browser.newPage({ viewport: { width: columns * (wide + 32) + (columns - 1) * 20 + 40, height: 800 }, deviceScaleFactor });
  await page.setContent(`<!doctype html><style>${CSS} .row { grid-template-columns: repeat(${columns}, minmax(0, 1fr)) }</style>${body}`, { waitUntil: 'load' });
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  await page.screenshot({ path: join(out, name), fullPage: true });
  await page.close();
}
for (const l of shown) {
  await sheet(`${l}.png`, 2, 358, `${head(l)}<div class="row">${THEMES.map(m => box(l, `390 ${m}`)).join('')}${THEMES.map(m => box(l, `sheet ${m}`, 'bare')).join('')}${THEMES.map(m => box(l, `toast ${m}`, 'bare')).join('')}</div>`, 1.5);
  await sheet(`${l}-wide.png`, 1, 1376, `${head(l)}<div class="row">${THEMES.map(m => box(l, `1440 ${m}`)).join('')}</div>`, 1);
}
const cell = (l, key) => shown.includes(l) ? box(l, key) : key.endsWith('light') ? `<div class="none">${l} is not shown. It failed ${report.directions[l].failures.length} check(s).</div>` : '<div></div>';
if (letters.length > 1) await sheet('overview.png', letters.length, 358, `<div class="row">${letters.map(l => `<div class="bare">${head(l)}</div>`).join('')}${THEMES.map(m => letters.map(l => cell(l, `390 ${m}`)).join('')).join('')}</div>`, 1);
await browser.close();
