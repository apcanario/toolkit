// How many frames the ball draws on a phone profile: 360 by 560 px, three dots for a pixel, the processor six times slower, no graphics card.
//   node docs/plans/i8/speed.mjs [looks]     the sphere of 3,000 points and 9,000 links as it was at the end of step I7 and as it is now, one with 60 points and 200 arcs, and the swap of two of those
// Run it alone: another process beside it is in the numbers.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), REPO = fileURLToPath(new URL('../../../', import.meta.url)), I7 = '846fadc', MS = 2500;
const ORDER = JSON.parse(readFileSync(`${REPO}ui/gallery/board.json`, 'utf8')), folder = n => ['fronts', 'concepts'].map(k => `ui/${k}/${n}/`).find(f => existsSync(REPO + f)), looks = process.argv.length > 2 ? process.argv.slice(2) : [...ORDER.looks, ...ORDER.concepts];
const now = path => readFileSync(REPO + path, 'utf8'), then = path => execFileSync('git', ['-C', REPO, 'show', `${I7}:${path}`], { encoding: 'utf8', maxBuffer: 1 << 26 });
const MANY = `const named = Array.from({ length: 80 }, (_, i) => ({ id: i, name: 'Plant ' + i, group: 'g' + i % 5, named: true })), points = [...named, ...Array.from({ length: 2920 }, (_, i) => ({ id: 80 + i, name: 'Bed ' + i, group: 'g' + i % 5 }))]; const DATA = { points, links: Array.from({ length: 9000 }, (_, i) => [i % 3000, (i * 7 + 13) % 3000, 1 + i % 5, 'beside']) };`;
const FEW = `const DATA = { points: Array.from({ length: 60 }, (_, i) => ({ id: i, name: 'Plant ' + i, group: 'g' + i % 5, named: true })), links: Array.from({ length: 200 }, (_, i) => [i % 60, (i * 7 + 11 + (i / 60 | 0)) % 60, 1 + i % 9, 'feeds']) };`;
const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
async function rate(look, { read, data, arcs = false, swap = false }) {
  const context = await browser.newContext({ viewport: { width: 360, height: 700 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }), page = await context.newPage(), at = folder(look);
  const one = read('ui/lib/instruments/sphere.html').replace('data-part="sphere"', `data-part="sphere"${arcs ? ' data-arcs' : ''}`), html = swap ? now('ui/lib/instruments/sphere-swap.html') : one, css = ['ui/lib/lib.css', 'ui/lib/instruments/sphere.css', ...swap ? ['ui/lib/instruments/sphere-swap.css'] : [], `${at}design/tokens.css`, `${at}components.css`, `${at}instruments/sphere.css`].map(read).join('\n');
  await page.route('http://speed.test/**', r => { const path = new URL(r.request().url()).pathname.slice(1); if (path === 'page.html') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0"><div id="host" style="height:560px" data-mode="dark"><template shadowrootmode="open"><style>:host{display:block;container-type:size}${css}</style>${html}</template></div><script type="module">import * as sphere from './ui/lib/instruments/sphere.js'; ${swap ? "import * as swap from './ui/lib/instruments/sphere-swap.js'; window.swap = swap;" : ''} import { mount } from './ui/lib/core.js'; import { look } from './${at}instruments/sphere.js'; ${data} const root = document.getElementById('host').shadowRoot; mount(root); window.frames = 0; window.part = root.querySelector('[data-part]'); root.querySelectorAll('[data-part="sphere"]').forEach((p, i) => { p.className = 'page tile sp'; sphere.fill(p, DATA); sphere.wear(p, i ? look : { ...look, frame(...a) { window.frames++; return look.frame(...a); } }); });</script>` }); if (!/\.js$/.test(path)) return r.fulfill({ status: 404 }); return r.fulfill({ contentType: 'text/javascript', body: read(path) }); });
  await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.goto('http://speed.test/page.html');
  await page.waitForTimeout(swap ? 6000 : 7500); // the first show, and the brake finds its place
  const got = await page.evaluate(async ([ms, swap]) => { if (swap) { const from = performance.now(), before = window.frames; window.swap.to(window.part, 'kitchen'); await new Promise(d => setTimeout(d, 1800)); return (window.frames - before) / (performance.now() - from) * 1000; } const from = performance.now(), before = window.frames; await new Promise(d => setTimeout(d, ms)); return (window.frames - before) / (performance.now() - from) * 1000; }, [MS, swap]);
  await context.close();
  return Math.round(got);
}
console.log('frames in a second   3,000 points: I7, now   60 points and 200 arcs   the swap of two of them');
for (const look of looks) { const row = []; for (const how of [{ read: then, data: MANY }, { read: now, data: MANY }, { read: now, data: FEW, arcs: true }, { read: now, data: FEW, swap: true }]) row.push(await rate(look, how)); console.log(`${look.padEnd(12)} ${String(row[0]).padStart(4)} ${String(row[1]).padStart(4)}   ${String(row[2]).padStart(4)}   ${String(row[3]).padStart(4)}`); }
await browser.close();
