// Thirteen ways of one finger or two over a place that calls noThrow(place, what, true), then a tap on a button: how many taps are heard, how large the page is, how far it scrolled. Real touches, in Chromium.
//   VERIFY_CHROMIUM=... node docs/plans/note-tap/ways.mjs ["pan-y"] [commit]     the touch-action of the place; a commit from before strokes.js: core.js of that one, and not the file of now. About a minute
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const root = new URL('../../../', import.meta.url), [act = 'pan-y', commit] = process.argv.slice(2), ROUNDS = 4, STEPS = 8;
const core = commit ? execFileSync('git', ['show', `${commit}:ui/lib/core.js`], { cwd: root, encoding: 'utf8' }) : readFileSync(new URL('ui/lib/strokes.js', root), 'utf8');
// where the fingers are, k from 0 to 1
const WAYS = {
  'two to the side': k => [[60+120*k,120],[60+120*k,240]],
  'two to the side, back': k => { const d = 60*Math.sin(Math.PI*k); return [[60+d,120],[60+d,240]]; },
  'two slanting side': k => [[60+120*k,120+30*k],[60+120*k,240+30*k]],
  'two to the side, uneven': k => [[60+120*k,120],[80+90*k,240]],
  'one rests, one to the side': k => [[60,120],[60+120*k,240]],
  'one finger to the side': k => [[60+120*k,120]],
  'pinch out across': k => [[170-100*k,180],[190+100*k,180]],
  'pinch out down': k => [[180,170-90*k],[180,190+90*k]],
  'pinch out, one rests': k => [[60,180],[100+180*k,180]],
  'pinch out while going side': k => [[80+40*k,180],[120+180*k,180]],
  'pinch in across': k => [[60+100*k,180],[300-100*k,180]],
  'two up': k => [[100,260-160*k],[220,260-160*k]],
  'one up': k => [[100,260-160*k]],
};
const PAGE = `<!doctype html><meta name="viewport" content="width=device-width"><title>ways</title><style>body { margin: 0; height: 3000px } #box { height: 340px; touch-action: ${act} } #tap { position: fixed; top: 500px; left: 0; width: 360px; height: 200px }</style><div id="box"></div><button id="tap">Play</button>
  <script type="module">import { noThrow } from './core.js'; noThrow(document.getElementById('box'), '#box', true); window.clicks = 0; document.getElementById('tap').onclick = () => clicks++; window.ready = true;</script>`;
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
async function round(way, i) {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 700 } }), page = await context.newPage();
  await page.route('http://ways.test/**', r => r.fulfill(r.request().url().endsWith('.js') ? { contentType: 'text/javascript', body: core } : { contentType: 'text/html', body: PAGE }));
  await page.goto('http://ways.test/'); await page.waitForFunction(() => window.ready);
  const cdp = await context.newCDPSession(page); let time = Date.now() / 1000;
  const send = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, timestamp: time += .012, touchPoints: at.map(([x, y], id) => ({ x, y, id })) }), begin = way(0);
  await send('touchStart', begin.slice(0, 1)); if (begin[1]) await send('touchStart', begin);
  for (let k = 1; k <= STEPS; k++) await send('touchMove', way(k / STEPS));
  if (begin[1] && i % 2) await send('touchEnd', way(1).slice(0, 1)); // each second time one finger lifts first
  await send('touchEnd', []); await send('touchStart', [[150, 600]]); await send('touchEnd', []); await page.waitForTimeout(250);
  const seen = await page.evaluate(() => [window.clicks, visualViewport.scale, scrollY + visualViewport.offsetTop]); await context.close(); return seen;
}
console.log(`touch-action: ${act}, core.js ${commit ?? 'of now'}`);
for (const [name, way] of Object.entries(WAYS)) {
  const all = []; for (let i = 0; i < ROUNDS; i++) all.push(await round(way, i));
  const from = (n, digits) => [Math.min, Math.max].map(f => f(...all.map(a => a[n])).toFixed(digits)).join(' to ');
  console.log(`${name.padEnd(28)} taps heard ${all.reduce((sum, a) => sum + a[0], 0)} of ${ROUNDS}, scale ${from(1, 2)}, scrolled ${from(2, 0)} px`);
}
await browser.close();
