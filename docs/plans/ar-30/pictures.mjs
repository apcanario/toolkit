// The pictures of the wild theme: node docs/plans/ar-30/pictures.mjs <folder of wild.py>/app. Each file has one view at 390, 1024 and 1440 px, by day over by night.
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), app = process.argv[2], KIND = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = createServer((q, r) => { const f = join(app, new URL(q.url, 'http://x').pathname); if (!extname(f) || !existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': KIND[extname(f)] ?? 'text/plain' }).end(readFileSync(f)); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`, b = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await b.newPage();
for (const [name, path] of [['sheet', 'show.html?open=sheet'], ['dialog', 'show.html?open=new-customer'], ['page', 'show.html'], ['app', 'index.html']]) {
  const shots = [];
  for (const mode of ['light', 'dark']) for (const width of [390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 }); await page.goto(url + path); await page.evaluate(m => { document.documentElement.dataset.mode = m; return document.fonts.ready.then(() => null); }, mode); await page.waitForTimeout(700);
    shots.push(`<img width="${width}" src="data:image/png;base64,${(await page.screenshot()).toString('base64')}">`);
  }
  await page.setViewportSize({ width: 2902, height: 1864 }); await page.setContent(`<style>body{margin:8px;background:#888;display:grid;grid-template-columns:390px 1024px 1440px;gap:16px}img{display:block}</style>${shots.join('')}`);
  const whole = (await page.screenshot({ fullPage: true })).toString('base64'); // half as large, so that a file stays small
  await page.setViewportSize({ width: 1451, height: 932 }); await page.setContent(`<style>body{margin:0}</style><img width="1451" src="data:image/png;base64,${whole}">`); await page.screenshot({ path: new URL(`${name}.jpg`, import.meta.url).pathname, type: 'jpeg', quality: 80 });
}
await b.close(); server.close();
