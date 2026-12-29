// The pictures of AR-22.1: before and after beside each other, in one theme. node docs/plans/ar-22/pictures.mjs /tmp/old.json /tmp/new.json <theme> <light|dark> <large|dense> <out.jpg>
import { readFileSync } from 'node:fs';
import { HIGH, launch, page, serve, tile } from './page.mjs';
const [was, now, theme, mode, size, out] = process.argv.slice(2), [a, b] = [was, now].map(f => JSON.parse(readFileSync(f))), look = { mode, size: size === 'dense' ? size : '' };
const pair = p => `<figure><figcaption>${p}: before, after</figcaption><div>${tile(a, theme, p, look)}${tile(b, theme, p, look)}</div></figure>`, columns = [[], [], []], high = [0, 0, 0];
for (const p of Object.keys(HIGH).sort((x, y) => HIGH[y] - HIGH[x])) { const i = high.indexOf(Math.min(...high)); columns[i].push(p); high[i] += HIGH[p] + 34; }
const site = await serve(() => page(a.looks[theme].faces + b.looks[theme].faces, 'body{margin:16px;background:#8b8b8b;display:grid;grid-template-columns:repeat(3,max-content);gap:24px;align-items:start}figure{margin:0 0 12px}figure div:not(.h){display:flex;gap:8px}figcaption{font:14px/22px sans-serif;color:#fff}', columns.map(c => `<section>${c.map(pair).join('')}</section>`).join('')));
const browser = await launch(), tab = await browser.newPage({ viewport: { width: 2256, height: 900 }, reducedMotion: 'reduce' });
await tab.goto(site.url); await tab.waitForFunction(() => window.ok); await tab.evaluate(() => document.fonts.ready.then(() => null)); await tab.waitForTimeout(300);
await tab.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 82 }); await browser.close(); site.close();
