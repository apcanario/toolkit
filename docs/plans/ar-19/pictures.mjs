#!/usr/bin/env node
// Before and after of AR-19, 800 px wide for a phone: node docs/plans/ar-19/pictures.mjs <a folder with the files of before>     VERIFY_CHROMIUM: another Chromium
// Before: git archive 9a385052 ui tokens docs/plans/ar-18 | tar x -C <folder>. In both: python3 ui/gallery/board_build.py --one-file
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), NOW = fileURLToPath(new URL('../../../', import.meta.url)), TREES = [['Before', process.argv[2]], ['After', NOW]], tmp = mkdtempSync(join(tmpdir(), 'ar-19-'));
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const src = png => `data:image/${png[0] === 0x89 ? 'png' : 'jpeg'};base64,${png.toString('base64')}`;
/** Before at the left and after at the right, or under each other; a row for each line of `rows`: its words and two pictures. */
async function compare(name, rows, under = false) {
  const page = await browser.newPage({ viewport: { width: 800, height: 100 } });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #555; font: 600 24px/1.2 sans-serif; color: #fff; } section + section { margin-top: 24px; } h2 { margin: 0 0 12px; font: inherit; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; align-items: start; } p { margin: 0; font-weight: 400; } img { display: block; width: 100%; }</style>${rows.map(([words, two]) => `<section><h2>${words}</h2><div>${under ? two.map((png, i) => `<p style="grid-column: 1 / -1">${TREES[i][0]}</p><img style="grid-column: 1 / -1" src="${src(png)}">`).join('') : TREES.map(t => `<p>${t[0]}</p>`).join('') + two.map(png => `<img src="${src(png)}">`).join('')}</div></section>`).join('')}`);
  await page.screenshot({ fullPage: true, path: join(HERE, `${name}.jpg`), type: 'jpeg', quality: 86 });
  await page.close();
}
const both = async take => { const out = []; for (const [, tree] of TREES) out.push(await take(tree)); return out; };
const open = async (url, width, height, scale = 3) => { const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale }); await page.goto(url); await page.evaluate(() => document.fonts.ready); return page; };

// 1. the danger button of eightbit, in a tile where its words take two lines
const danger = mode => both(async tree => {
  const page = await open(`${pathToFileURL(join(tree, 'ui/gallery/out/switchboard.html'))}?theme=eightbit&mode=${mode}`, 640, 520);
  await page.locator('#grid').evaluate(host => { const item = host.shadowRoot.querySelector('[data-item="danger"]'); for (const e of [item, item.querySelector('[data-cell]')]) if (e) e.style.cssText = 'width: 264px; height: 222px; content-visibility: visible'; for (const e of item.children) if (!e.matches('[data-cell]') && !e.querySelector('[data-cell]')) e.style.display = 'none'; item.style.cssText += '; position: fixed; left: 0; top: 0; z-index: 99'; });
  await page.waitForTimeout(300);
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: 264, height: 222 } }); await page.close(); return png;
});
await compare('1-danger', [['eightbit, light', await danger('light')], ['eightbit, dark', await danger('dark')]]);

// 3. the token sheet in a page with a margin of 32 px at 768 px; the red line is that margin
const margin = side => both(async tree => {
  const file = join(tmp, 'sheet.html');
  execFileSync('python3', [join(tree, 'tokens/showcase.py'), join(NOW, 'ui/fronts/grv/design/tokens.json'), '--name', 'Groovebox', '--out', file]);
  writeFileSync(file, readFileSync(file, 'utf8').replace(/<body[^>]*>/, '$&<p style="margin:0;padding:20px 32px;font:700 20px/1.2 sans-serif;display:flex;justify-content:space-between"><span>The page</span><span>Menu</span></p>'));
  const page = await open(pathToFileURL(file).href, 768, 700);
  await page.evaluate(() => { document.body.style.cssText += '; --sx-margin: 32px; margin: 0'; for (const at of ['left', 'right']) document.body.append(Object.assign(document.createElement('i'), { style: `position: fixed; z-index: 9; top: 0; bottom: 0; ${at}: 32px; width: 1px; background: #f00` })); });
  const png = await page.screenshot({ clip: { x: side === 'left' ? 0 : 508, y: 0, width: 260, height: 420 } }); await page.close(); return png;
});
await compare('3-margin', [['The left edge, 768 px wide', await margin('left')], ['The right edge', await margin('right')]]);

// 4. the picture for a phone; 5. the search field of the demo page
// two pieces cut out of the two pictures, for a phone cannot show the whole of both: where they stand in each is measured by hand
const piece = async places => {
  const out = [];
  for (const [i, [, tree]] of TREES.entries()) {
    const [x, y, width, height] = places[i], page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(`<body style="margin:0;overflow:hidden"><img style="position:absolute;left:${-x}px;top:${-y}px" src="${src(readFileSync(join(tree, 'docs/plans/ar-18/phone.jpg')))}">`);
    out.push(await page.screenshot()); await page.close();
  }
  return out;
};
await compare('4-phone', [['The dense page', await piece([[406, 55, 380, 475], [16, 1177, 768, 366]])], ['The tooltip', await piece([[14, 1412, 380, 155], [16, 2833, 768, 236]])]], true);
const search = mode => both(async tree => { const page = await open(`${pathToFileURL(join(tree, 'docs/plans/ar-18/desk.html'))}?size=finger&mode=${mode}`, 390, 340); const png = await page.screenshot(); await page.close(); return png; });
await compare('5-search', [['390 px wide, light', await search('light')], ['Dark', await search('dark')]]);
await browser.close(); rmSync(tmp, { recursive: true });
