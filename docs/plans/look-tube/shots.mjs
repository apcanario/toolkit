// The pictures of the look: node docs/plans/look-tube/shots.mjs <folder> [look]. First: sh docs/plans/look-tube/make.sh
// all.jpg: each part and each instrument at the size that a phone gives it, by night at the left and by day at the right. The rest, as png: the same for each mode, and what the parts do when a hand is on them.
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), out = resolve(process.argv[2] ?? 'shots'), look = process.argv[3] ?? 'tube';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), errors = [], png = b => `data:image/png;base64,${b.toString('base64')}`;
const open = async (mode, height = 11600) => {
  const page = await browser.newPage({ viewport: { width: 390, height }, deviceScaleFactor: 2, hasTouch: true });
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (!/^(data|file|blob):/.test(r.url())) errors.push(r.url()); });
  await page.goto(`file://${here}/../../../ui/gallery/out/switchboard.html?theme=${look}&mode=${mode}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  return page;
};
const tiles = async page => {
  const boxes = await page.evaluate(() => { const into = root => [...root.querySelectorAll('*')].flatMap(e => [...(e.matches('[data-cell]') ? [e] : []), ...(e.shadowRoot ? into(e.shadowRoot) : [])]); return into(document).map(c => { const r = c.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; }).filter(r => r.width > 100 && r.height > 60); });
  await page.addStyleTag({ content: '#bar { visibility: hidden !important }' });
  return Promise.all(boxes.map(async clip => ({ ...clip, src: png(await page.screenshot({ clip })) })));
};
const cells = Object.fromEntries(await Promise.all(['dark', 'light'].map(async mode => { const page = await open(mode), all = await tiles(page); await page.close(); return [mode, all]; })));
const img = t => `<img src="${t.src}" style="width:${t.width}px;height:${t.height}px">`;
const half = mode => { const small = cells[mode].filter(t => t.width < 300), large = cells[mode].filter(t => t.width >= 300); return `<div class="${mode}"><section>${small.map(img).join('')}</section><section>${large.map(img).join('')}</section></div>`; };
const sheet = async (html, width, path, more = {}) => { const page = await browser.newPage({ viewport: { width, height: 200 }, deviceScaleFactor: more.scale ?? 1 }); await page.setContent(`<!doctype html><style>body{margin:0;display:flex;background:#1b1b1b}div{padding:14px;box-sizing:border-box}.dark{background:#1b1b1b}.light{background:#ececec}section{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;margin-bottom:12px}img{display:block}</style>${html}`); await page.screenshot({ path, fullPage: true, ...(path.endsWith('jpg') ? { type: 'jpeg', quality: 82 } : {}) }); await page.close(); };
const WIDE = 3 * 358 + 2 * 12 + 28;
await Promise.all([
  sheet(`<style>div{width:${WIDE}px;flex:none}</style>${half('dark')}${half('light')}`, WIDE * 2, `${out}/all.jpg`),
  ...['dark', 'light'].map(m => sheet(`<style>div{width:${WIDE}px;flex:none}</style>${half(m)}`, WIDE, `${out}/${m}.png`)),
]);
// a hand on it
await Promise.all(['dark', 'light'].map(async mode => {
  const page = await open(mode, 844), shots = [], take = async () => shots.push(png(await page.screenshot())), by = (role, name) => page.getByRole(role, { name }).first();
  await by('button', 'Play').click(); await by('radio', 'High').click(); await by('switch', 'Motion').click(); await page.waitForTimeout(500); await take();
  await by('button', 'Open sheet').click(); await page.waitForTimeout(600); await take(); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  await by('tab', 'Year').click(); await by('button', /^next/i).click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(700); await take();
  await by('button', 'Save').click(); await page.waitForTimeout(600); await take();
  const row = shots.map(s => `<img src="${s}" style="width:390px;height:844px">`).join('');
  await sheet(`<div class="${mode}" style="display:flex;gap:12px">${row}</div>`, 390 * 4 + 64, `${out}/hand-${mode}.png`);
  await page.close();
}));
await browser.close();
console.log(errors.length ? errors : 'no error, no request');
process.exit(errors.length ? 1 : 0);
