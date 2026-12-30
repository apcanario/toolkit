// The board before and after, tile beside tile: node docs/plans/ar-24-8/pictures.mjs <before.html> <after.html> <theme> <light|dark> <width of the window> <out.jpg> [part,part]
// The two files: python3 ui/gallery/board_build.py --one-file, on two commits. WALL=1 sets the tiles of the second file alone, close together.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [before, after, theme, mode, wide, out, only] = process.argv.slice(2), width = +wide;
const parts = (only ?? 'button,card,choice,slider,tabs,field,row,switch,pager,alert,table,sheet,radar,sphere,dial,strip').split(',');
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), shots = [];
for (const file of process.env.WALL ? [after] : [before, after]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' }), own = {};
  await page.goto(`${pathToFileURL(resolve(file)).href}?theme=${theme}&mode=${mode}`); await page.waitForTimeout(1500);
  for (const p of parts) {
    const tile = page.locator(`[data-item="${p}"]`).first();
    if (!await tile.count()) continue;
    await tile.scrollIntoViewIfNeeded(); await page.waitForTimeout(250);
    own[p] = (await tile.screenshot({ type: 'jpeg', quality: 88 })).toString('base64');
  }
  shots.push(own); await page.close();
}
const sheet = await browser.newPage({ viewport: { width: process.env.WALL ? 1240 : width < 500 ? 1560 : 1300, height: 800 } });
const pair = p => `<figure><figcaption>${p}</figcaption>${shots.map(s => s[p] ? `<img src="data:image/jpeg;base64,${s[p]}">` : '<i>missing before</i>').join('')}</figure>`;
await sheet.setContent(`<style>body{margin:12px;background:#8b8b8b;display:grid;grid-template-columns:repeat(${process.env.WALL ? 3 : width < 500 ? 2 : 1},1fr);column-gap:16px;font:13px sans-serif;color:#fff}figure{margin:0 0 12px;break-inside:avoid;display:flex;flex-wrap:wrap;gap:8px;align-items:start}figcaption{width:100%}img,i{max-width:${process.env.WALL ? '100%' : 'calc(50% - 4px)'}}</style>${parts.filter(p => shots.at(-1)[p]).map(pair).join('')}`);
await sheet.screenshot({ path: out, type: 'jpeg', quality: 62, fullPage: true });
await browser.close();
