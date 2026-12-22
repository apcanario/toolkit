// The pictures of directions.py: each screen, one tall picture per direction, and the overview.
//   node design/shots.mjs <out>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { serve } from '../verify/dist/index.js';
import { PHONE, THEMES, settle } from './screens.mjs';

const out = process.argv[2], report = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'));
const letters = Object.keys(report.directions), shown = letters.filter(l => report.directions[l].ok), names = report.screens.map(([n]) => n);
const s = await serve(out), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined });
const esc = t => t.replace(/[&<]/g, c => ({ '&': '&amp;', '<': '&lt;' })[c]);

async function screen(letter, name, colorScheme) {
  const page = await browser.newPage({ ...PHONE, colorScheme });
  await page.goto(`${s.origin}/${letter}/${name}.html`);
  await settle(page);
  await page.screenshot({ path: join(out, letter, `${name}-${colorScheme}.png`), fullPage: true, animations: 'disabled', caret: 'hide' });
  await page.close();
}
await Promise.all(shown.map(async l => { for (const n of names) for (const t of THEMES) await screen(l, n, t); }));

// the frame of the pictures is the tool's own: neutral, so that it belongs to no direction
const CSS = `* { box-sizing: border-box; margin: 0 } body { background: #3a3a3e; color: #fff; font: 500 17px/1.4 system-ui, sans-serif }
  header { padding: 20px 16px 4px } header b { font-size: 44px; line-height: 1; margin-inline-end: 10px } small { display: block; font-size: 14px; color: #d6d6dc }
  h2 { font-size: 15px; font-weight: 500; padding: 18px 16px 6px } img { display: block; width: 390px }
  .over { display: grid; grid-template-columns: repeat(${letters.length}, 390px); gap: 0 14px; width: ${404 * letters.length + 14}px; padding: 0 14px; } .over header { min-height: 190px; padding-inline: 0 } .over header b { font-size: 84px } .over h2 { grid-column: 1 / -1; padding-inline: 0; font-size: 22px }
  .over header, .over small { font-size: 21px } .crop { height: 844px; overflow: hidden } .none { display: grid; place-content: center; text-align: center; padding: 30px; background: #5a5a60; font-size: 24px }`;
const head = l => {
  const d = report.directions[l], missed = d.not_measured.reduce((n, m) => n + m.cases, 0);
  return `<header><b>${l}</b>${esc(d.name)}<small>${esc(d.idea)}${missed ? ` Contrast not measured: ${missed} case(s).` : ''}</small></header>`;
};
async function sheet(file, body, width, deviceScaleFactor) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, deviceScaleFactor });
  await page.goto(`${s.origin}/report.json`);   // same origin, so the pictures load
  await page.setContent(`<!doctype html><base href="${s.origin}/"><style>${CSS}</style>${body}`, { waitUntil: 'load' });
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  await page.screenshot({ path: join(out, file), fullPage: true });
  await page.close();
}
const label = (n, t) => `${esc(report.screens.find(([k]) => k === n)[1])}, ${t}`;
await Promise.all(shown.map(l => sheet(`${l}.png`, head(l) + THEMES.flatMap(t => names.map(n => `<h2>${label(n, t)}</h2><img src="${l}/${n}-${t}.png">`)).join(''), 390, 2)));
const rows = [[names[0], 'light'], [names[0], 'dark'], [names[1], 'light'], [names[2], 'light']];
await sheet('overview.png', `<div class="over">${letters.map(head).join('')}${rows.map(([n, t], i) => `<h2>${label(n, t)}</h2>` + letters.map(l => shown.includes(l)
  ? `<div class="crop"><img src="${l}/${n}-${t}.png"></div>` : `<div class="crop none">${i ? '' : `${l} is not shown.<br>It failed ${report.directions[l].failures.length} check(s).`}</div>`).join('')).join('')}</div>`, 404 * letters.length + 14, 1);
await browser.close(); s.close();
