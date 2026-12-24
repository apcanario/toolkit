// The pictures of docs/plans/i9/: in each look the filter with its list and one card open, the sheet with two choices on, and the ladder, by day and by night.
//   node docs/plans/i9/shots.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), here = p => fileURLToPath(new URL(p, import.meta.url)), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const LOOKS = ['esc', 'ram', 'wado', 'rdr', 'academy', 'rstr', 'rlx', 'grv', 'portfolio', 'rcl', 'minimal', 'fantasy', 'scifi', 'eightbit'], png = b => 'data:image/png;base64,' + b.toString('base64');
const sheet = async (file, cells, columns, wide, quality = 70) => { const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage(); await page.setContent(`<style>body{margin:0;display:inline-grid;grid-template-columns:repeat(${columns},auto);gap:10px;padding:12px;background:#fff;font:13px system-ui;color:#171717}figure{margin:0}img{display:block;margin-top:4px;width:${wide}px}</style>${cells.map(([text, src]) => `<figure>${text}<img src="${src}"></figure>`).join('')}`); await page.waitForTimeout(200); await page.locator('body').screenshot({ path: here(file), type: 'jpeg', quality }); };
const open = async (mode, width = 390) => { const page = await (await browser.newContext({ viewport: { width, height: 800 }, deviceScaleFactor: 1.5, colorScheme: mode, reducedMotion: 'reduce' })).newPage(); await page.goto('file://' + here('handbook.html')); return page; };
const all = async (mode, kind, act, width) => { const page = await open(mode, width), cells = []; for (const look of LOOKS) { const h = page.locator(`.host[data-look="${look}"][data-kind="${kind}"]`); await h.evaluate(el => el.scrollIntoView({ block: 'center' })); const whole = await act?.(h, page); await page.mouse.move(1, 1); await page.waitForTimeout(150); cells.push([look, png(await (whole ? page : h).screenshot())]); if (whole) await h.locator('[data-el="close"]').click(); } return cells; };
const card = async h => { await h.locator('[data-card] > details > summary').nth(1).click({ timeout: 5000 }); await h.evaluate(el => el.shadowRoot.activeElement?.blur()); };
const choose = async h => { await h.locator('[data-el="opener"]').click(); await h.locator('[data-group="kind"] [value]').nth(0).click(); await h.locator('[data-group="level"] [value]').nth(0).click(); return true; };
await Promise.all([
  all('light', 'facets', card).then(c => sheet('cards-day.jpg', c, 7, 216)), all('dark', 'facets', card).then(c => sheet('cards-night.jpg', c, 7, 216)),
  all('light', 'facets', choose).then(c => sheet('sheets-day.jpg', c, 7, 216)),
  all('light', 'ladder').then(c => sheet('ladders-day.jpg', c, 7, 216)), all('dark', 'ladder').then(c => sheet('ladders-night.jpg', c, 7, 216)),
]);
await browser.close();
