// Pictures for the review and for the page. node docs/plans/look-scifi/shots.mjs <folder> [rdr]
// "rdr" makes the four pictures of rdr (rdr-*.webp is made of them by build.py --rdr <folder>): first python3 ui/gallery/board_build.py --one-file
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , out = 'out', what] = process.argv;
const here = new URL('.', import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const open = async (url, width = 390) => { const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: 2 }); await page.goto(url); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300); return page; };
if (what === 'rdr') {
  const board = fileURLToPath(new URL('../../../ui/gallery/out/switchboard.html', here));
  await Promise.all(['light', 'dark'].map(async mode => {
    const page = await open(`file://${board}?theme=rdr&mode=${mode}`);
    for (const [name, css] of [['dial', '[data-part="dial"]:not([data-form])'], ['fader', '[data-part="dial"][data-form="fader"]'], ['number', '[data-part="dial"][data-form="number"]'], ['pad', '[data-part="touch-pad"]:not(:has([data-el="lane"]))']]) {
      const part = page.locator(css).first(); await part.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
      await part.evaluate(el => { const css = new CSSStyleSheet(); css.replaceSync('[data-el="label"], [data-el="value"], [data-el="unit"], [data-el="name"], [data-el="x-label"], [data-el="y-label"], output { visibility: hidden !important }'); el.getRootNode().adoptedStyleSheets = [...el.getRootNode().adoptedStyleSheets, css]; });
      await part.screenshot({ path: `${out}/${name}-${mode}.png` });
    }
  }));
} else {
  const url = new URL('page.html', here).href;
  await Promise.all(['glass', 'seam', 'metal'].flatMap(look => ['light', 'dark'].map(async mode => {
    const page = await open(`${url}?look=${look}&mode=${mode}`);
    await page.addStyleTag({ content: '.bar { position: static !important }' });
    await page.locator(`section.set.${look}`).screenshot({ path: `${out}/${look}-${mode}.png` });
    await page.locator(`.four.${look}`).screenshot({ path: `${out}/${look}-${mode}-four.png` });
  })).concat([390, 1440].map(async width => { const page = await open(url, width); await page.screenshot({ path: `${out}/page-${width}.png`, fullPage: true }); })));
}
await browser.close();
