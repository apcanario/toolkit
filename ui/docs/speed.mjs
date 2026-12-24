// How long a page of the site takes on a slow phone: a network of 1.6 Mbit/s with 150 ms to the server, a processor four times slower, nothing in the cache, files with gzip as a host sends them.
//   python3 ui/docs/build.py && node ui/docs/speed.mjs [FOLDER]      five loads of each page, the middle one counts
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const OUT = process.argv[2] ?? fileURLToPath(new URL('out/site', import.meta.url)), RUNS = 5;
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
let sent = 0;
const server = createServer((q, r) => {
  const file = join(OUT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  try { const raw = readFileSync(file), zip = extname(file) !== '.woff2', body = zip ? gzipSync(raw) : raw; sent += body.length; r.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'text/plain', ...zip && { 'content-encoding': 'gzip' } }).end(body); } catch { r.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const at = `http://127.0.0.1:${server.address().port}/`, exe = process.env.VERIFY_CHROMIUM, browser = await chromium.launch(exe ? { executablePath: exe } : {});
const middle = list => list.sort((a, b) => a - b)[list.length >> 1];
console.log('page                     first picture   the part   weight before a scroll');
for (const path of ['index.html', 'which.html', 'foundations.html', 'parts/tabs.html', 'parts/handpan.html']) {
  const first = [], part = [];
  let kB = 0;
  for (let run = 0; run < RUNS; run++) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await context.newPage(), cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    // the part is there when the look has put its class on it, and it has a size
    await page.addInitScript(() => { const see = () => { const hosts = [document.querySelector('#grid:not([hidden])'), document.getElementById('played')?.shadowRoot?.children[0]?.firstElementChild]; if (hosts.some(h => h?.shadowRoot?.querySelector('[data-el][class]:not([class=""])')?.getBoundingClientRect().height)) window.partAt = performance.now(); else requestAnimationFrame(see); }; requestAnimationFrame(see); });
    sent = 0;
    await page.goto(at + path, { waitUntil: 'networkidle' });
    kB = Math.round(sent / 1000);
    const got = await page.evaluate(() => [performance.getEntriesByName('first-contentful-paint')[0]?.startTime, window.partAt]);
    first.push(got[0]);
    if (got[1]) part.push(got[1]);
    await context.close();
  }
  const s = ms => `${(ms / 1000).toFixed(2)} s`;
  console.log(`${path.padEnd(24)} ${s(middle(first)).padEnd(15)} ${(part.length ? s(middle(part)) : '-').padEnd(10)} ${kB} kB`);
}
await browser.close();
server.close();
