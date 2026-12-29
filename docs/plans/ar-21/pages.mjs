// One page of an app with the ten of tables (AR-21.5), as take.py gives them, with the library running: node docs/plans/ar-21/pages.mjs <out.png> <width> <look:mode,...> [columns of the picture] [dense]
// Each look has the same HTML; only its style sheet is another one. FROM=<folder of another checkout> draws rcl as it was there.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, wide, list, columns = 2, size = ''] = process.argv.slice(2), looks = list.split(','), root = process.env.FROM ?? new URL('../../../', import.meta.url).pathname, PARTS = ['table-bar', 'pick-rows', 'pagination', 'history', 'open-rows', 'cells-to-edit', 'huge-table', 'own-columns'];
const kits = Object.fromEntries([...new Set(looks.map(l => l.split(':')[0]))].map(n => { const to = mkdtempSync(join(tmpdir(), 'pages-')); execFileSync('python3', [join(root, 'ui/take.py'), ...PARTS, 'act-on-many', 'work-table', '--look', n, '--into', to], { stdio: 'pipe' }); return [n, to]; }));
const piece = (n, p) => `<section class="${p}">${readFileSync(join(kits[n], 'look/markup', `${p}.html`), 'utf8')}</section>`;
const html = (n, mode) => `<!doctype html><html lang="en" data-mode="${mode}"${size && ` data-size="${size}"`}><meta charset="utf-8"><title>${n}</title><link rel="stylesheet" href="look/look.css"><style>body { margin: 0; padding: clamp(12px, 2vw, 28px); background: var(--a-page, var(--bg)) } main { display: grid; gap: 28px 32px; grid-template-columns: minmax(0, 1fr); align-items: start } section { min-width: 0 } [data-cell] { height: auto !important; min-height: 420px }
  @media (min-width: 900px) { main { grid-template-columns: repeat(12, minmax(0, 1fr)) } .table-bar, .pick-rows, .pagination { grid-column: 1 / 9 } .history { grid-column: 9 / -1; grid-row: 1 / 4 } .open-rows, .cells-to-edit { grid-column: span 6 } .huge-table { grid-column: 1 / 7 } .own-columns { grid-column: 7 / -1 } }</style><main>${PARTS.map(p => piece(n, p)).join('')}</main>
  <script type="module">${PARTS.filter(p => existsSync(join(kits[n], `${p}.js`))).map(p => `import './${p}.js';`).join('')} import { mount } from './core.js'; mount(document); window.ready = true;</script></html>`;
const server = createServer((q, r) => { const [, n, ...rest] = q.url.split(/[?/]/), f = join(kits[n] ?? '', ...rest); if (rest[0] === 'light' || rest[0] === 'dark') return r.writeHead(200, { 'content-type': 'text/html' }).end(html(n, rest[0])); existsSync(f) && extname(f) ? r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }[extname(f)] ?? 'text/plain' }).end(readFileSync(f)) : r.writeHead(404).end(); });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), shots = await Promise.all(looks.map(async l => {
  const [n, mode] = l.split(':'), tab = await browser.newPage({ viewport: { width: +wide, height: 900 }, deviceScaleFactor: +(process.env.SCALE ?? 1), reducedMotion: 'reduce' }); tab.on('pageerror', e => console.log(l, e.message));
  await tab.goto(`http://127.0.0.1:${server.address().port}/${n}/${mode}`.replace(`/${mode}`, `/${mode}/`).replace(/\/$/, '')); await tab.waitForFunction(() => window.ready); await tab.evaluate(() => document.fonts.ready.then(() => 0)); await tab.waitForTimeout(500);
  const over = await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.log(`${l} at ${wide}: ${over} px out at the side`);
  return `<figure><figcaption>${process.env.NAME ?? ''}${n}, ${mode}, ${wide} px</figcaption><img src="data:image/png;base64,${(await tab.screenshot({ fullPage: true })).toString('base64')}" width="${wide}"></figure>`; }));
const sheet = await browser.newPage({ viewport: { width: columns * (+wide + 16) + 16, height: 800 }, deviceScaleFactor: +(process.env.SCALE ?? 1) }); await sheet.setContent(`<style>body { margin: 16px; background: #777; display: grid; grid-template-columns: repeat(${columns}, ${wide}px); gap: 16px; align-items: start; font: 15px sans-serif; color: #fff } figure { margin: 0 } figcaption { padding-bottom: 6px } img { display: block }</style>${shots.join('')}`);
await sheet.screenshot({ path: out, fullPage: true }); await browser.close(); server.close(); for (const to of Object.values(kits)) rmSync(to, { recursive: true });
