// The parts of the fourth train in this look, by night at the left and by day at the right, each as a hand leaves it: node docs/plans/look-tube/new.mjs <file>.jpg [look]. First: sh docs/plans/look-tube/make.sh
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), out = resolve(process.argv[2] ?? 'new-parts.jpg'), look = process.argv[3] ?? 'tube', errors = [], png = b => `data:image/png;base64,${b.toString('base64')}`;
const PARTS = ['select', 'search', 'checkbox', 'radio', 'link', 'danger', 'alert', 'table', 'sphere-swap', 'picked-card', 'filter-rail', 'glossary', 'picture-dictionary', 'film', 'language', 'trail-reader', 'find-all', 'cited-answer', 'line-in-place', 'work-steps'];
// what a hand does first
const DO = {
  'trail-reader': c => c.locator('[data-el="beside"] button, [data-el="beside"] a').first().click(),
  'cited-answer': null, table: c => c.locator('thead button').nth(1).click(),
  'sphere-swap': c => c.locator('[role="option"]').nth(3).evaluate(e => e.click()),
};
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const half = async mode => {
  const page = await browser.newPage({ viewport: { width: 390, height: 1100 }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce' }), shots = [];
  page.setDefaultTimeout(6000); page.on('pageerror', e => errors.push(e.message));
  await page.goto(`file://${here}/../../../ui/gallery/out/switchboard.html?theme=${look}&mode=${mode}`);
  await page.evaluate(() => document.fonts.ready); await page.addStyleTag({ content: '#bar { visibility: hidden !important }' });
  for (const part of PARTS) {
    const cell = page.locator(`[data-cell="${part}"]`).first();
    try { await cell.evaluate(e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(450); await DO[part]?.(cell); await page.mouse.move(1, 1); await page.waitForTimeout(700); shots.push([part, png(await cell.screenshot())]); if (part === 'filter-rail') { await cell.locator('[data-el="rail"]').click(); await page.waitForTimeout(400); shots.push(['its list', png(await cell.locator('[data-el="list"]').screenshot())]); await page.keyboard.press('Escape'); } } catch (e) { errors.push(`${mode} ${part}: ${e.message.split('\n')[0]}`); }
  }
  await page.close(); return `<div class="${mode}">${shots.map(([name, src]) => `<figure>${name.replaceAll('-', ' ')}<img src="${src}"></figure>`).join('')}</div>`;
};
const both = await Promise.all(['dark', 'light'].map(half)), page = await browser.newPage({ viewport: { width: 2320, height: 200 } });
await page.setContent(`<!doctype html><style>body{margin:0;display:flex}div{flex:1;box-sizing:border-box;padding:14px;columns:3;column-gap:14px;font:13px system-ui}.dark{background:#1b1b1b;color:#ddd}.light{background:#ececec;color:#222}figure{margin:0 0 14px;break-inside:avoid}img{display:block;width:100%;margin-top:3px}</style>${both.join('')}`);
await page.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 80 });
await browser.close();
console.log(errors.length ? errors : 'no error');
