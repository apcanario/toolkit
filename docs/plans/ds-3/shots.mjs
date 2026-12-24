// The pictures of the site for a phone: node docs/plans/ds-3/shots.mjs writes site.html, one file and no request.
//   python3 ui/docs/build.py && node docs/plans/ds-3/shots.mjs     (VERIFY_CHROMIUM=<path>: another Chromium)
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const at = path => fileURLToPath(new URL(path, import.meta.url)), OUT = at('../../../ui/docs/out/site');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = createServer((q, r) => { const p = new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html'); try { r.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'text/plain' }).end(readFileSync(join(OUT, p))); } catch { r.writeHead(404).end(); } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const site = `http://127.0.0.1:${server.address().port}/`, exe = process.env.VERIFY_CHROMIUM, browser = await chromium.launch(exe ? { executablePath: exe } : {});

const PHONE = [390, 844], WIDE = [1440, 900];
const GROUPS = [
  ['The way in', 'The first page, and from a need to a part.', [
    ['The first page', 'index.html', PHONE, 'light'], ['“Which part do I need?”, with two words', 'which.html', PHONE, 'light', p => p.fill('#need', 'notes scale')],
    ['The search, over each page', 'index.html', PHONE, 'dark', async p => { await p.click('.thumb [data-opens]'); await p.fill('#query', 'views of one thing'); }], ['The first page, wide', 'index.html', WIDE, 'light']]],
  ['Two part pages', 'Handpan, an instrument, and tabs, a standard part.', [
    ['Handpan: live, then when', 'parts/handpan.html', PHONE, 'light'], ['An example beside its code, and the bad one', 'parts/tabs.html', PHONE, 'light', p => p.evaluate(() => document.getElementById('example-tabs-views').scrollIntoView())],
    ['Tabs, wide', 'parts/tabs.html?theme=portfolio&mode=light', WIDE, 'light'], ['Handpan, wide and dark', 'parts/handpan.html?theme=scifi&mode=dark', WIDE, 'dark']]],
  ['One part, another look', 'The switch under the part. The page round it stays as it is.', [
    ...['esc', 'fantasy', 'eightbit', 'rstr'].map(look => [look, `parts/handpan.html?theme=${look}&mode=light`, PHONE, 'light'])]],
  ['Light and dark', 'The page follows the phone. The part has a switch of its own.', [
    ['Page light, part dark', 'parts/tabs.html?theme=ram&mode=dark', PHONE, 'light'], ['Page dark, part light', 'parts/tabs.html?theme=ram&mode=light', PHONE, 'dark']]],
];
const figures = [];
for (const [title, line, shots] of GROUPS) {
  let inside = '';
  for (const [name, path, [width, height], colorScheme, act] of shots) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme, deviceScaleFactor: width < 700 ? 2 : 1.5 });
    await page.goto(site + path, { waitUntil: 'networkidle' });
    await act?.(page);
    await page.waitForTimeout(700);
    const jpg = (await page.screenshot({ type: 'jpeg', quality: 72 })).toString('base64');
    inside += `<figure class="${width < 700 ? 'phone' : 'wide'}"><img alt="${name}" width="${width}" height="${height}" src="data:image/jpeg;base64,${jpg}"><figcaption>${name}</figcaption></figure>\n`;
    await page.close();
  }
  figures.push(`<section><h2>${title}</h2><p>${line}</p><div class="row">\n${inside}</div></section>`);
}
await browser.close();
server.close();
const font = (name, file, weight) => `@font-face{font-family:"${name}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(at(`../../../ui/fronts/academy/fonts/${file}`)).toString('base64')}) format("woff2")}`;
writeFileSync(at('site.html'), readFileSync(at('page.template'), 'utf8')
  .replace('{{fonts}}', () => [font('DM Sans', 'dm-sans-latin-400-normal.woff2', 400), font('DM Sans', 'dm-sans-latin-600-normal.woff2', 600), font('Space Mono', 'space-mono-latin-400-normal.woff2', 400)].join('\n'))
  .replace('{{body}}', () => figures.join('\n')));
