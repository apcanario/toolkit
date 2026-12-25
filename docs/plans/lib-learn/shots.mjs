#!/usr/bin/env node
// Pictures of the page: each look with its parts, day beside night. One file for each look, or with --sheet one picture of all: docs/plans/lib-learn/sheet.jpg.
//   node docs/plans/lib-learn/shots.mjs <folder> [look...]
//   node docs/plans/lib-learn/shots.mjs --sheet            VERIFY_CHROMIUM: another Chromium
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const [out, ...only] = process.argv.slice(2), HERE = new URL('.', import.meta.url), PAGE = new URL('reading.html', HERE).href, all = out === '--sheet';
if (!out) { console.error('usage: node docs/plans/lib-learn/shots.mjs <folder> [look...], or --sheet'); process.exit(2); }
if (!all) mkdirSync(out, { recursive: true });
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const first = await browser.newPage(); await first.goto(PAGE);
const looks = only.length ? only : await first.evaluate(() => [...document.querySelectorAll('#look option')].map(o => o.value).filter(Boolean)), order = [...looks], shots = new Map();
await first.close();
// the tiles of a look in one block of five columns
const COLUMNS = [['drawer', 'copy'], ['drawer-side', 'continue'], ['reader', 'wide'], ['reader-list', 'theme'], ['contents', 'questions']];
const BLOCK = 'header { display: none } body { padding: 14px !important } main { grid-template-columns: repeat(5, 345px) !important; gap: 14px !important; padding: 0 !important; align-items: start } main > div { display: grid; gap: 14px } figcaption span { display: none }';
await Promise.all([0, 1, 2, 3].map(async () => {
  const page = await browser.newPage({ viewport: { width: 1810, height: 760 }, deviceScaleFactor: 1 });
  for (let look = looks.shift(); look; look = looks.shift()) for (const mode of ['light', 'dark']) {
    await page.goto('about:blank'); await page.goto(`${PAGE}#look=${look}&mode=${mode}`);
    await page.addStyleTag({ content: BLOCK });
    await page.evaluate(columns => { const list = document.getElementById('list'); for (const names of columns) { const box = document.createElement('div'); box.append(...names.map(n => list.querySelector(`figure:has([data-of="${n}"])`))); list.append(box); } }, COLUMNS);
    await page.evaluate(() => document.fonts.ready.then(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))));
    if (all) shots.set(`${look} ${mode}`, (await page.screenshot({ fullPage: true })).toString('base64')); else await page.screenshot({ path: join(out, `${look}-${mode}.png`), fullPage: true });
  }
  await page.close();
}));
if (all) {
  const page = await browser.newPage({ viewport: { width: 2400, height: 1000 }, deviceScaleFactor: 1 });
  const img = (look, mode) => `<img src="data:image/png;base64,${shots.get(`${look} ${mode}`)}">`;
  await page.setContent(`<style>body { margin: 0; background: #777; font: 600 22px/1.2 system-ui; color: #fff } h2 { margin: 0; padding: 10px 14px; font: inherit } div { display: grid; grid-template-columns: 1fr 1fr } img { width: 100%; display: block }</style>${order.map(l => `<h2>${l}</h2><div>${img(l, 'light')}${img(l, 'dark')}</div>`).join('')}`);
  await page.screenshot({ path: fileURLToPath(new URL('sheet.jpg', HERE)), type: 'jpeg', quality: 80, fullPage: true });
}
await browser.close();
