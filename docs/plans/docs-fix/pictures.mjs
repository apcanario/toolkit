// Old beside new, for each repair that one sees: 390.jpg and 1280.jpg. In both the device is dark, and the page says "light dark", as an app does.
//   node docs/plans/docs-fix/pictures.mjs <old switchboard.html> <new switchboard.html>     each from: python3 ui/gallery/board_build.py --one-file
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';

const FILES = process.argv.slice(2, 4).map(f => pathToFileURL(f).href), HERE = new URL('.', import.meta.url).pathname;
const focus = { type: 'ma', focus: true };
const SHOTS = [
  ['scifi: the number of the slider', 'scifi', '#grid [data-cell="slider"]'],
  ...[['minimal', 'glossary'], ['rcl', 'glossary'], ['portfolio', 'glossary']].map(([look, part]) => [`${look}: the frame of the focus, ${part}`, look, `#played [data-part="${part}"] [data-el="head"]`, focus]),
  ['rcl: the frame of the focus, Search', 'rcl', '#form [data-part="search"]', { ...focus, round: 12 }],
  ...['minimal', 'wado', 'eightbit', 'fantasy'].map(look => [`${look}: the frame and the cross, find all`, look, '#played [data-part="find-all"] [data-el="input"]', { ...focus, round: 12 }]),
  ['portfolio: the sign of the date, dark device', 'portfolio', '#form [data-cell="typed-fields"]'],
  ['esc by day, 250 ms after the group is seen', 'esc', '#form [data-cell="text-field"]', { soon: 250 }],
  ['Search says how many it finds', 'portfolio', '#form [data-part="search"]', { type: 'choir, first' }],
];
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
async function shoot(file, width, [, look, place, { type, focus, round = 0, soon } = {}]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2, colorScheme: 'dark' });
  await page.goto(`${file}?theme=${look}&mode=light`);
  await page.evaluate(() => { document.head.append(Object.assign(document.createElement('meta'), { name: 'color-scheme', content: 'light dark' })); document.getElementById('bar').style.visibility = 'hidden'; });
  const at = page.locator(place).first();
  if (soon) { await at.evaluate(e => e.scrollIntoView({ block: 'center' })); await page.waitForFunction(() => document.getElementById('form').dataset.mode === 'light'); await page.waitForTimeout(soon); }
  else { await at.evaluate(e => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(700); }
  if (type) { const input = at.locator('input[type="search"]').or(at.and(page.locator('input'))).first(); await input.fill(type); if (focus) { await page.keyboard.press('Shift'); await input.focus(); } else await input.blur(); await page.waitForTimeout(300); }
  const r = await at.boundingBox(), shot = await page.screenshot({ clip: { x: Math.max(0, r.x - round), y: r.y - round, width: Math.min(r.width + 2 * round, width), height: Math.min(r.height + 2 * round, 420) } });
  await page.close();
  return { src: `data:image/png;base64,${shot.toString('base64')}`, wide: Math.min(r.width + 2 * round, width) };
}
for (const width of [390, 1280]) {
  const rows = [];
  for (const shot of SHOTS) rows.push([shot[0], ...await Promise.all(FILES.map(f => shoot(f, width, shot)))]); // one row at a time: a picture 250 ms after a moment wants a quiet machine
  const page = await browser.newPage({ viewport: { width: Math.ceil(Math.max(...rows.map(r => r[1].wide))) * 2 + 60, height: 600 } });
  await page.setContent(`<style>body{margin:16px;background:#8a8a8a;font:600 14px system-ui}p{margin:14px 0 6px}div{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}</style><div><b>Old</b><b>New</b></div>${rows.map(([name, a, b]) => `<p>${name}</p><div><img width="${a.wide}" src="${a.src}"><img width="${b.wide}" src="${b.src}"></div>`).join('')}`);
  await page.screenshot({ path: `${HERE}${width}.jpg`, type: 'jpeg', quality: 82, fullPage: true });
}
await browser.close();
