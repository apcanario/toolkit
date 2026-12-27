#!/usr/bin/env node
// Before and after of AR-20, the type of rcl, beside each other: node docs/plans/ar-20/pictures.mjs <a folder with the files of before>     VERIFY_CHROMIUM: another Chromium
// Before: git archive 31e746f2 | tar x -C <folder>. In both: python3 ui/gallery/board_build.py --one-file
// phone.jpg: windows of 390 px in their real size. wide.jpg: windows of 1440 px, one pixel for each.
import { chromium } from '@playwright/test';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), NOW = fileURLToPath(new URL('../../../', import.meta.url)), TREES = [process.argv[2], NOW];
if (!process.argv[2]) throw new Error('say the folder with the files of before');
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});

async function piece(tree, [, file, mode, size, wide, high, group], scale) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: scale });
  await page.goto(`${pathToFileURL(join(tree, file)).href}?theme=rcl&mode=${mode}&size=${size}`); await page.evaluate(() => document.fonts.ready);
  if (group) { // the board: the head of a group is at the top of the window
    await page.evaluate(name => { [...document.querySelectorAll('h2, h3')].find(h => h.textContent.trim() === name).scrollIntoView(); }, group);
    await page.addStyleTag({ content: '#bar { visibility: hidden }' });
  }
  await page.waitForTimeout(900); await page.mouse.move(wide - 2, high - 2);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
async function sheet(name, wide, scale, rows) {
  const html = (await Promise.all(rows.map(async row => `<section><p>${row[0]}</p><div>${(await Promise.all(TREES.map(tree => piece(tree, row, scale)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: scale });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 8px; background: #777; font: 600 17px/1.2 sans-serif; color: #fff; } p { margin: 0 0 6px; } section { margin-top: 14px; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; } img { display: block; width: 100%; }</style><div><p>Before</p><p>After</p></div>${html}`);
  await page.screenshot({ fullPage: true, path: join(HERE, `${name}.jpg`), type: 'jpeg', quality: 84 }); await page.close();
}
const PLAN = 'docs/plans/ar-18/', BOARD = 'ui/gallery/out/switchboard.html';
await sheet('phone', 800, 2, [
  ['Fields, dark', BOARD, 'dark', '', 390, 560, 'Inputs and selection'],
  ['A dense page, dark', `${PLAN}desk.html`, 'dark', 'dense', 390, 420],
  ['A form, light', `${PLAN}tools-form.html`, 'light', 'finger', 390, 560],
  ['The way back up and a table, dark', `${PLAN}side-crumbs.html`, 'dark', 'finger', 390, 480],
]);
await sheet('wide', 2900, 1, [
  ['The board at 1440 px, dark', BOARD, 'dark', '', 1440, 900, 'Inputs and selection'],
  ['A dense page at 1440 px, light', `${PLAN}desk.html`, 'light', 'dense', 1440, 520],
  ['A dense page at 1440 px, dark', `${PLAN}side-crumbs.html`, 'dark', 'dense', 1440, 520],
]);
await browser.close();
