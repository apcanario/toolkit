// Two fingers on a place that calls noThrow(place, what, true). Their first px goes in one of eight directions, then the stroke goes on; after each stroke a tap on a button. How many of 20 taps are heard? Real touches, in Chromium.
//   VERIFY_CHROMIUM=... node docs/plans/lib-keys/first-px.mjs ["pan-y"] [commit]     the touch-action of the place; a commit from before strokes.js: core.js of that one, and not the file of now; "none": no library at all. Half a minute
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const root = new URL('../../../', import.meta.url), [act = 'pan-y', commit] = process.argv.slice(2), TAPS = 20;
const core = commit === 'none' ? 'export const noThrow = () => {};' : commit ? execFileSync('git', ['show', `${commit}:ui/lib/core.js`], { cwd: root, encoding: 'utf8' }) : readFileSync(new URL('ui/lib/strokes.js', root), 'utf8');
const FIRST = { right: [1, 0], 'right and down': [1, 1], down: [0, 1], 'left and down': [-1, 1], left: [-1, 0], 'left and up': [-1, -1], up: [0, -1], 'right and up': [1, -1] };
// where the stroke goes after its first px
const slow = [2, 4, 9, 20, 40, 70, 110], WAYS = { 'then to the side': d => [d, 0], 'then up': d => [0, -d] };
const PAGE = `<!doctype html><meta name="viewport" content="width=device-width"><title>first</title><style>body { margin: 0; height: 3000px } #box { height: 400px; touch-action: ${act} } #tap { position: fixed; top: 500px; left: 0; width: 360px; height: 200px }</style><div id="box"></div><button id="tap">Play</button>
  <script type="module">import { noThrow } from './core.js'; noThrow(document.getElementById('box'), '#box', true); window.clicks = window.held = window.moves = 0; document.getElementById('tap').onclick = () => clicks++; addEventListener('touchmove', e => { moves++; if (e.defaultPrevented) held++; }); window.ready = true;</script>`;
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
let lost = 0;
async function count(name, first, way) {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 700 } }), page = await context.newPage();
  await page.route('http://first.test/**', r => r.fulfill(r.request().url().endsWith('.js') ? { contentType: 'text/javascript', body: core } : { contentType: 'text/html', body: PAGE }));
  await page.goto('http://first.test/'); await page.waitForFunction(() => window.ready);
  const cdp = await context.newCDPSession(page); let time = Date.now() / 1000;
  const send = (type, ...at) => cdp.send('Input.dispatchTouchEvent', { type, timestamp: time += .012, touchPoints: at.map(([x, y], id) => ({ x, y, id })) }), two = (x, y) => [[120 + x, 150 + y], [120 + x, 270 + y]];
  let moved = 0;
  for (let i = 0; i < TAPS; i++) {
    await send('touchStart', two(0, 0)[0]); await send('touchStart', ...two(0, 0)); await send('touchMove', ...two(...first));
    for (const d of slow) { const [x, y] = way(d); await send('touchMove', ...two(first[0] + x, first[1] + y)); }
    await send('touchEnd'); await send('touchStart', [150, 600]); await send('touchEnd'); await page.waitForTimeout(80);
    moved = Math.max(moved, await page.evaluate(() => { const y = scrollY; scrollTo(0, 0); return y; }));
  }
  const { clicks, held, moves, scale } = await page.evaluate(() => ({ clicks, held, moves, scale: visualViewport.scale }));
  await context.close();
  if (clicks < TAPS && name.endsWith('side')) lost++; // up and down belong to the browser
  return `${name.padEnd(36)} taps heard ${clicks} of ${TAPS}, moves held ${held} of ${moves}, scale ${scale.toFixed(2)}, scrolled ${Math.round(moved)} px`;
}
const jobs = Object.entries(WAYS).flatMap(([on, way]) => Object.entries(FIRST).map(([name, first]) => [`${name}, ${on}`, first, way])), said = [];
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const n = jobs.length, job = jobs.shift(); said.push([n, await count(...job)]); } }));
console.log(`touch-action: ${act}, core.js ${commit ?? 'of now'}`);
for (const [, line] of said.sort((a, b) => b[0] - a[0])) console.log(line);
await browser.close();
process.exitCode = lost ? 1 : 0;
