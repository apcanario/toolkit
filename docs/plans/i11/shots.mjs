// The pictures of docs/plans/i11/: in each look the trail reader and find-all, the cited answer and the line in place, and the work steps while they work and after it, by day and by night.
//   node docs/plans/i11/shots.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), here = p => fileURLToPath(new URL(p, import.meta.url)), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const LOOKS = ['esc', 'ram', 'wado', 'rdr', 'academy', 'rstr', 'rlx', 'grv', 'portfolio', 'rcl', 'minimal', 'fantasy', 'scifi', 'eightbit'], png = b => 'data:image/png;base64,' + b.toString('base64');
const sheet = async (file, cells, columns, wide, quality = 68) => { const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage(); await page.setContent(`<style>body{margin:0;display:inline-grid;grid-template-columns:repeat(${columns},auto);gap:10px;padding:12px;background:#fff;font:13px system-ui;color:#171717}figure{margin:0}img{display:block;margin-top:4px;width:${wide}px}</style>${cells.map(([text, src]) => `<figure>${text}<img src="${src}"></figure>`).join('')}`); await page.waitForTimeout(200); await page.locator('body').screenshot({ path: here(file), type: 'jpeg', quality }); };
const all = async (mode, kind, act) => { const page = await (await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1.5, colorScheme: mode, reducedMotion: 'reduce' })).newPage(), cells = []; await page.goto('file://' + here('library.html')); for (const look of LOOKS) { const h = page.locator(`.host[data-look="${look}"][data-kind="${kind}"]`); await h.evaluate(el => el.scrollIntoView({ block: 'center' })); await act?.(h, page); await page.mouse.move(1, 1); await page.waitForTimeout(150); cells.push([look, png(await h.screenshot())]); } return cells; };
const on = h => h.locator('[data-el="link"]').first().click(), ask = h => h.locator('[data-again]').click();
await Promise.all([
  all('light', 'trail-reader', on).then(c => sheet('readers-day.jpg', c, 7, 200)), all('dark', 'trail-reader', on).then(c => sheet('readers-night.jpg', c, 7, 200)),
  all('light', 'find-all').then(c => sheet('finds-day.jpg', c, 7, 200)), all('light', 'cited-answer').then(c => sheet('answers-day.jpg', c, 7, 200)),
]);
await Promise.all([all('light', 'line-in-place').then(c => sheet('lines-day.jpg', c, 7, 200)), all('dark', 'line-in-place').then(c => sheet('lines-night.jpg', c, 7, 200)), all('light', 'work-steps', ask).then(c => sheet('steps-day.jpg', c, 7, 200))]);
await browser.close();
