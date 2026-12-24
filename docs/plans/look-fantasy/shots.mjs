// The pictures of the three directions: node docs/plans/look-fantasy/shots.mjs <folder> [pick] [paper]
// "pick" also writes pick-<name>.jpg, the small pictures at the top of the page. Then run build.py again.
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const paper = process.argv.includes('paper'), names = paper ? ['a', 'b', 'c'] : [1, 2, 3];
const here = dirname(fileURLToPath(import.meta.url)), out = resolve(process.argv[2] ?? 'shots');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const requests = [], errors = [];
await Promise.all(['night', 'day'].flatMap(mode => names.map(async n => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  page.on('request', r => { if (!/^(data|file|blob):/.test(r.url())) requests.push(r.url()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + here + (paper ? '/paper.html' : '/page.html'));
  await page.evaluate(() => document.fonts.ready);
  if (mode === 'day') await page.click('#mode');
  await page.addStyleTag({ content: '#bar { position: static !important }' });
  const look = page.locator(`.d${n}`);
  await look.screenshot({ path: `${out}/${n}-${mode}.png` });
  if (process.argv.includes('pick') && mode === 'night') {
    await look.locator('.t-dial').screenshot({ path: `${here}/pick-${n}.jpg`, type: 'jpeg', quality: 78 });
  }
  await page.close();
})));
await browser.close();
console.log(errors.length || requests.length ? { errors, requests } : 'no error, no request');
process.exit(errors.length || requests.length ? 1 : 0);
