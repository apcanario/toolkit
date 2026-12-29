// The rounds of styles and layout in one change of look with a tile of the board in view, and which line of the script asked for each: node docs/plans/tk-49/rounds.mjs [look] [cell] [file] [the look before it]
// First `python3 ui/gallery/board_build.py --one-file`. At CPU 6x, the third change to that look. Every line: when, what, how long, how many elements, who asked.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(new URL('../../../ui/tests/', import.meta.url))('@playwright/test');
const [look = 'portfolio', cell = 'chart', file = new URL('../../../ui/gallery/out/switchboard.html', import.meta.url).pathname, after = ''] = process.argv.slice(2);
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(`file://${file}?theme=esc&mode=dark`);
await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {}))));
await page.waitForTimeout(1500);
await page.locator(`#grid [data-cell="${cell}"]`).first().evaluate(e => e.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(1500);
const looks = await page.evaluate(() => [...document.querySelectorAll('#themes [value]')].map(e => e.value)), before = after || looks[(looks.indexOf(look) + looks.length - 1) % looks.length];
const cdp = await page.context().newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
const swap = to => page.evaluate(async to => {
  const frame = () => new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); }));
  performance.mark(`tk-from-${to}`); document.querySelector(`#themes [value="${to}"]`).click(); await frame(); performance.mark(`tk-end-${to}`); await new Promise(done => setTimeout(done, 80));
}, to);
for (let i = 0; i < 2; i++) { await swap(before); await swap(look); }
await swap(before);
await browser.startTracing(page, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.stack', 'blink.user_timing'] });
await swap(look);
const { traceEvents } = JSON.parse((await browser.stopTracing()).toString()), lines = readFileSync(file, 'utf8').split('\n');
const from = traceEvents.find(e => e.name === `tk-from-${look}`).ts, end = traceEvents.find(e => e.name === `tk-end-${look}`).ts, sums = {};
for (const e of traceEvents.filter(e => e.ph === 'X' && e.ts >= from && e.ts <= end && ['UpdateLayoutTree', 'Layout', 'PrePaint', 'Paint', 'Layerize', 'Commit', 'FunctionCall', 'RunMicrotasks'].includes(e.name)).sort((a, b) => a.ts - b.ts)) {
  const data = e.args.beginData ?? e.args.data ?? {}, stack = data.stackTrace ?? [], many = e.args.elementCount ?? (data.dirtyObjects !== undefined ? `${data.dirtyObjects} of ${data.totalObjects}` : '');
  (sums[e.name] ??= [0, 0]); sums[e.name][0]++; sums[e.name][1] += e.dur / 1000;
  console.log(`${((e.ts - from) / 1000).toFixed(1).padStart(7)} ${e.name.padEnd(17)}${(e.dur / 1000).toFixed(1).padStart(7)} ms  ${String(many).padEnd(12)} ${stack.slice(0, 3).map(s => `${s.functionName || '-'}:${s.lineNumber}`).join(' < ')}  ${stack[0] ? (lines[stack[0].lineNumber - 1] ?? '').slice(Math.max(0, stack[0].columnNumber - 30), stack[0].columnNumber + 40).trim() : ''}`);
}
console.log(`the change: ${((end - from) / 1000).toFixed(0)} ms;`, Object.entries(sums).map(([k, [n, ms]]) => `${k} ${n} times ${ms.toFixed(0)} ms`).join(', '));
await browser.close();
