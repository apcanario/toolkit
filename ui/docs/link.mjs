// The picture that a link to the site shows when somebody sends it: link.png, 1200 x 630. By hand, when the words of the home or a theme in it change:
//   python3 ui/docs/build.py && node ui/docs/link.mjs [FOLDER]
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const HERE = fileURLToPath(new URL('.', import.meta.url)), OUT = process.argv[2] ?? join(HERE, 'out/site');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const THEMES = [['minimal', 'light'], ['scifi', 'dark'], ['fantasy', 'light'], ['tube', 'dark']]; // all drawn for armory
const server = createServer((q, r) => { const file = q.url.split('?')[0].slice(1) || 'index.html'; try { const body = readFileSync(join(OUT, file)); r.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'text/plain' }).end(body); } catch { r.writeHead(404).end(); } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const site = `http://127.0.0.1:${server.address().port}/`, exe = process.env.VERIFY_CHROMIUM, browser = await chromium.launch(exe ? { executablePath: exe } : {});
const tiles = [];
for (const [theme, mode] of THEMES) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await page.goto(`${site}?theme=${theme}&mode=${mode}`, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  const tile = page.locator('#played [data-part="handpan"]').first();
  await tile.evaluate(el => { for (const e of el.querySelectorAll('*')) if (!e.childElementCount && /^\s*D Kurd/i.test(e.textContent)) e.style.visibility = 'hidden'; }); // its title would be cut at the edge
  tiles.push(`data:image/png;base64,${(await tile.screenshot()).toString('base64')}`);
  await page.close();
}
const claim = /<h1[^>]*>([^<]*)<\/h1>/.exec(readFileSync(join(OUT, 'index.html'), 'utf8'))[1];
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<!doctype html><style>
  * { box-sizing: border-box } body { margin: 0; width: 1200px; height: 630px; display: grid; grid-template-columns: 480px 1fr; background: #f4f4f4; color: #161616; font: 650 26px/1.2 Inter, system-ui, sans-serif }
  div { padding: 40px; border-right: 3px solid; display: flex; flex-direction: column; justify-content: space-between } b { font: inherit; font-size: 30px } p { margin: 0; font-size: 60px; line-height: 1.05; font-weight: 750; letter-spacing: -.03em }
  main { display: grid; grid-template: 1fr 1fr / 1fr 1fr; gap: 3px; background: #161616 } img { display: block; width: 100%; height: 100%; min-height: 0; object-fit: cover }
</style><div><b>armory</b><p>${claim}</p></div><main>${tiles.map(src => `<img src="${src}">`).join('')}</main>`);
await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
await page.screenshot({ path: join(HERE, 'link.png') });
await browser.close(); server.close();
