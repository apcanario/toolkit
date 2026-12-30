// A steadier measure than the clock: how long the main thread is busy in one change of look, with no brake. node docs/plans/tk-59/busy.mjs [--part chart] [--rounds 6] <page> <page> …
// From one of the four looks of the base to another, builds in turns. The lower quarter of all changes, for a shared machine adds time and never takes any: ms, and of it by kind. Six rounds of three builds take a minute.
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
const { chromium } = createRequire(new URL('../../../ui/tests/', import.meta.url))('@playwright/test');
const { values: { part, rounds }, positionals: files } = parseArgs({ allowPositionals: true, options: { part: { type: 'string', default: 'chart' }, rounds: { type: 'string', default: '6' } } });
const walk = [0, 1, 0, 2, 0, 3, 1, 2, 1, 3, 2, 3, 0].map(i => ['esc', 'grv', 'portfolio', 'rcl'][i]), KINDS = { UpdateLayoutTree: 'styles', Layout: 'layout', PrePaint: 'paint', Paint: 'paint', Layerize: 'paint', Commit: 'paint' }, builds = [];
for (const file of files) {
  const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`file://${file}?theme=esc&mode=dark`);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {}))));
  await page.waitForTimeout(1600);
  await page.locator(part === 'chart' ? '#grid [data-cell="chart"]' : `.played [data-cell="${part}"]`).evaluate(e => e.scrollIntoView({ block: 'center' }));
  builds.push({ file, browser, page, all: [] });
}
await builds[0].page.waitForTimeout(3000);
for (let round = 0; round <= +rounds; round++) for (const { browser, page, all } of round % 2 ? [...builds].reverse() : builds) {
  await browser.startTracing(page, { categories: ['toplevel', 'devtools.timeline', 'blink.user_timing'] });
  await page.evaluate(async walk => { for (const to of walk) { performance.mark('tap'); document.querySelector(`#themes [value="${to}"]`).click(); await new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); })); performance.mark('seen'); await new Promise(done => setTimeout(done, 60)); } }, walk);
  const events = JSON.parse((await browser.stopTracing()).toString()).traceEvents.sort((a, b) => a.ts - b.ts), taps = events.filter(e => e.name === 'tap'), seen = events.filter(e => e.name === 'seen');
  if (round) taps.slice(1).forEach((tap, i) => {
    const end = seen[i + 1].ts, sum = { busy: 0, styles: 0, layout: 0, paint: 0 };
    let past = tap.ts;
    for (const e of events) if (e.ph === 'X' && e.pid === tap.pid && e.tid === tap.tid && e.ts + e.dur > tap.ts && e.ts < end) {
      const from = Math.max(e.ts, past), to = Math.min(e.ts + e.dur, end);
      if (to > from) { sum.busy += to - from; past = to; }
      if (KINDS[e.name]) sum[KINDS[e.name]] += e.dur;
    }
    all.push(sum);
  });
}
console.log(`${part} in view, ${rounds * 12} changes of each build, the lower quarter, ms`);
for (const { file, browser, all } of builds) { console.log(file.split('/').at(-1).padEnd(18), Object.keys(all[0]).map(k => `${k} ${(all.map(s => s[k]).sort((a, b) => a - b)[all.length >> 2] / 1000).toFixed(1)}`).join(', ')); await browser.close(); }
