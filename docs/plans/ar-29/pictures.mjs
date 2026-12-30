// Three states beside each other: before AR-22, after AR-22, now. SLICE=<2, 3, 4> node docs/plans/ar-29/pictures.mjs <old.json> <main.json> <now.json> <theme> <light|dark> <width of a tile> <out.jpg> [part,part]
// The files come from docs/plans/ar-22/dump.py. WIDTH of a tile: 358 on a phone of 390 px, 595 in a window of 1440 px, as on the board
import { readFileSync } from 'node:fs';
const { HIGH, launch, page, serve, tile } = await import('../ar-22/page.mjs');
const [old, main, now, theme, mode, wide, out, only] = process.argv.slice(2), three = [old, main, now].map(f => JSON.parse(readFileSync(f))), width = +wide, look = { mode, size: process.env.DENSE ? 'dense' : '', width };
const parts = Object.keys(HIGH).filter(p => !only || only.split(',').includes(p)).sort((x, y) => HIGH[y] - HIGH[x]), many = Math.min(parts.length, width > 400 ? 1 : 2), columns = Array.from({ length: many }, () => []), high = Array(many).fill(0);
for (const p of parts) { const i = high.indexOf(Math.min(...high)); columns[i].push(p); high[i] += HIGH[p] + 34; }
const three_of = p => `<figure><figcaption>${p}: before AR-22, after it, now</figcaption><div>${three.map(d => d.looks[theme].cells[p] ? tile(d, theme, p, look) : '').join('')}</div></figure>`;
const site = await serve(() => page(three.map(d => d.looks[theme].faces).join(''), `body{margin:16px;background:#8b8b8b;display:grid;grid-template-columns:repeat(${many},max-content);gap:24px;align-items:start}figure{margin:0 0 12px}figure div:not(.h){display:flex;gap:8px}figcaption{font:14px/22px sans-serif;color:#fff}`, columns.map(c => `<section>${c.map(three_of).join('')}</section>`).join('')));
const browser = await launch(), size = { width: many * (3 * width + 40) + 12, height: 900 }, tab = await browser.newPage({ viewport: size, reducedMotion: 'reduce' });
tab.on('pageerror', e => console.log(e.message)); await tab.goto(site.url); await tab.waitForFunction(() => window.ok); await tab.evaluate(() => document.fonts.ready.then(() => null)); await tab.setViewportSize({ ...size, height: await tab.evaluate(() => document.documentElement.scrollHeight) }); await tab.waitForTimeout(700);
await tab.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: +(process.env.QUALITY ?? 80) }); await browser.close(); site.close();
