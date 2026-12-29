// The pictures of AR-21.8, from app.html: the same app at 390, 1024 and 1440 px in four themes, and in all 14 on one sheet.
//   node docs/plans/ar-21/pictures-8.mjs        after build-app.py
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), HERE = new URL('./', import.meta.url), FOUR = ['rcl', 'esc', 'portfolio', 'grv'], MODES = ['light', 'dark'];
const ALL = [...FOUR, 'academy', 'ram', 'rdr', 'rlx', 'wado', 'minimal', 'scifi', 'eightbit', 'fantasy', 'tube'], browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const shot = async (theme, mode, width, height, open) => {
  const t = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }); t.on('pageerror', e => console.log(theme, String(e)));
  await t.goto(`${new URL('app.html', HERE)}?theme=${theme}&mode=${mode}&bare=1`); await t.waitForLoadState('load'); await t.evaluate(() => document.fonts.ready.then(() => null));
  if (open) { await t.getByLabel('Tick invoice 1057').check(); await t.getByRole('button', { name: 'Actions for invoice 1053' }).click(); await t.getByRole('menuitem', { name: 'Open' }).click(); }
  await t.mouse.move(0, 0); await t.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur(); }); await t.waitForTimeout(300); const png = (await t.screenshot()).toString('base64'); await t.close(); return [`${theme}, ${mode}`, png];
};
const sheet = async (name, columns, wide, all) => {
  const pics = []; for (let i = 0; i < all.length; i += 4) pics.push(...await Promise.all(all.slice(i, i + 4).map(a => shot(...a))));
  const t = await browser.newPage({ viewport: { width: columns * (wide + 16) + 16, height: 600 } });
  await t.setContent(`<style>body{margin:16px;background:#777;color:#fff;font:16px sans-serif;display:grid;grid-template-columns:repeat(${columns},${wide}px);gap:16px}figure{margin:0}img{display:block;width:100%;margin-top:4px}</style>${pics.map(([n, s]) => `<figure>${n}<img src="data:image/png;base64,${s}"></figure>`).join('')}`);
  await t.waitForFunction(() => [...document.images].every(i => i.complete)); await t.screenshot({ path: new URL(name, HERE).pathname, fullPage: true, type: 'jpeg', quality: 80 }); await t.close(); console.log(name);
};
const pairs = (looks, ...more) => looks.flatMap(l => MODES.map(m => [l, m, ...more]));
await sheet('phone-8.jpg', 8, 390, pairs(FOUR, 390, 1500));
await sheet('middle-8.jpg', 4, 820, pairs(FOUR, 1024, 1100));
await sheet('desktop-8.jpg', 4, 960, pairs(FOUR, 1440, 900, true));
await sheet('themes-8.jpg', 4, 760, pairs(ALL, 1280, 960));
await browser.close();
