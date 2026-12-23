// What a slow drag costs in an open sheet with 12 parts, like the settings of esc: 10 rows of choices and 2 sliders. The app writes 4 words on each step.
//   node docs/plans/g11/cost.mjs before=<folder of an old ui/lib> now=ui/lib      RUNS=5, RATE=6 (how much slower the CPU is), VERIFY_CHROMIUM
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const libs = process.argv.slice(2).map(a => a.split('=')), RUNS = +(process.env.RUNS ?? 5), RATE = +(process.env.RATE ?? 6), rows = {};
const row = (_, i) => `<h3>row ${i}</h3><div data-part="choice" aria-label="row ${i}">${[0, 1, 2, 3, 4, 5].map(n => `<button data-el="item" aria-checked="${n === 1}">choice ${n}</button>`).join('')}</div>`;
const slider = id => `<h3>${id} · <span id="${id}Word">-</span></h3><div data-part="slider"><input data-el="input" id="${id}" type="range" min="0" max="100" value="0" aria-label="${id}"></div>`;
const page = `<!doctype html><meta name="viewport" content="width=device-width"><style>input { width: 100%; height: 44px; margin: 0 } button { min-height: 44px } [data-part=slider] { background: linear-gradient(red, red) 0 0 / calc(var(--at) * 100%) 100% no-repeat }</style>
<h1 id="title">-</h1><p id="line">-</p><button data-opens="s">open</button><dialog data-part="sheet" id="s"><h2 data-el="heading">Settings</h2>${slider('level')}${slider('pace')}${Array.from({ length: 10 }, row).join('')}</dialog>
<script type="module">import './choice.js'; import './slider.js'; import './sheet.js'; import { mount } from './core.js'; mount(document);
const say = (id, w) => { document.getElementById(id).textContent = w; };
addEventListener('input', () => { N.input++; say('title', 'Calm'); say('line', 'D minor'); say('levelWord', level.value < 50 ? 'soft' : 'full'); say('paceWord', 'still'); });</script>`;

const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const middle = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
async function one([name, dir]) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await context.newPage(), cdp = await context.newCDPSession(p);
  await p.route('http://cost.test/**', r => { const f = new URL(r.request().url()).pathname.slice(1); return r.fulfill(f ? { contentType: 'text/javascript', body: readFileSync(`${dir}/${f}`) } : { contentType: 'text/html', body: page }); });
  await p.addInitScript(() => { window.N = { input: 0, rows: 0 }; const ask = Element.prototype.querySelectorAll; Element.prototype.querySelectorAll = function (s) { if (s === '[data-el="item"]') N.rows++; return ask.call(this, s); }; });
  await p.goto('http://cost.test/'); await p.tap('[data-opens]'); await p.waitForTimeout(300);
  const b = await p.locator('#level').boundingBox(), touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x: b.x + 8 + (b.width - 16) * x, y: b.y + b.height / 2 }] });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE }); await cdp.send('Performance.enable');
  const read = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value * 1000]));
  await p.evaluate(() => { N.input = N.rows = 0; window.gaps = []; let last = performance.now(); const draw = () => { const n = performance.now(); gaps.push(n - last); last = n; requestAnimationFrame(draw); }; requestAnimationFrame(draw); });
  const m0 = await read(), t0 = Date.now(), sent = [];
  await touch('touchStart', 0);
  for (let i = 1; i <= 90; i++) { sent.push(touch('touchMove', i / 90)); const w = t0 + i * 16.7 - Date.now(); if (w > 0) await new Promise(r => setTimeout(r, w)); }
  await Promise.all(sent); await touch('touchEnd'); await p.waitForTimeout(100);
  const m1 = await read(), { N, gaps } = await p.evaluate(() => ({ N, gaps }));
  (rows[name] ??= []).push({ steps: N.input, rows: N.rows, script: (m1.ScriptDuration - m0.ScriptDuration) / N.input, style: (m1.RecalcStyleDuration - m0.RecalcStyleDuration + m1.LayoutDuration - m0.LayoutDuration) / N.input, long: Math.max(...gaps) });
  await context.close();
}
for (let i = 0; i < RUNS; i++) for (const lib of i % 2 ? [...libs].reverse() : libs) await one(lib);
console.log(`the middle of ${RUNS} drags of 1.5 s, the CPU ${RATE} times slower`);
for (const [name, r] of Object.entries(rows)) { const m = k => middle(r.map(x => x[k])); console.log(`${name.padEnd(8)} steps ${m('steps')} | rows looked at ${m('rows')} | script ${m('script').toFixed(2)} ms a step (${r.map(x => x.script.toFixed(2)).join(' ')}) | style and layout ${m('style').toFixed(2)} ms | longest frame ${m('long').toFixed(0)} ms`); }
await browser.close();
