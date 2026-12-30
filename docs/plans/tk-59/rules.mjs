// Which rules cost time in one change of look: node docs/plans/tk-59/rules.mjs <page> [look] [the look before it] [cell]
// Chromium counts for each selector how often it was asked, how often a quick look was enough to say no, and how long that took. The counting itself is slow, so the times are shares and no ms of a real change.
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../../../ui/tests/', import.meta.url))('@playwright/test');
const [file, look = 'grv', before = 'esc', cell = 'chart'] = process.argv.slice(2);
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(`file://${file}?theme=esc&mode=dark`);
await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {}))));
await page.waitForTimeout(1500);
await page.locator(cell === 'chart' ? '#grid [data-cell="chart"]' : `.played [data-cell="${cell}"]`).evaluate(e => e.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(1500);
const swap = to => page.evaluate(async to => { performance.mark(`from ${to}`); document.querySelector(`#themes [value="${to}"]`).click(); await new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); })); performance.mark(`end ${to}`); }, to);
for (const to of [before, look, before]) { await swap(to); await page.waitForTimeout(60); }
// which sheet a rule is in, by its words: the sheets of the document, of the grid and of the instruments
const sheets = await page.evaluate(async look => {
  document.querySelector(`#themes [value="${look}"]`).click();
  const walk = rules => [...rules].flatMap(r => [...r.selectorText ? [r.selectorText] : [], ...r.cssRules ? walk(r.cssRules) : []]), at = [['the page', [...document.styleSheets]]], own = root => [...root.styleSheets, ...root.adoptedStyleSheets];
  at.push(['grid', own(document.getElementById('grid').shadowRoot)]);
  const deep = root => { for (const e of root.querySelectorAll('*')) if (e.shadowRoot) { at.push([e.dataset.cell ?? 'an instrument', own(e.shadowRoot)]); deep(e.shadowRoot); } };
  for (const p of document.querySelectorAll('.played')) { at.push(['played', own(p.shadowRoot)]); deep(p.shadowRoot); }
  return at.flatMap(([name, all]) => all.map(s => [name, walk(s.cssRules)])).filter(([, s]) => s.length);
}, look);
await page.waitForTimeout(60); await swap(before); await page.waitForTimeout(60);
await browser.startTracing(page, { categories: ['devtools.timeline', 'blink.user_timing', 'disabled-by-default-blink.debug', 'disabled-by-default-devtools.timeline'] });
await swap(look);
const { traceEvents } = JSON.parse((await browser.stopTracing()).toString()), from = traceEvents.find(e => e.name === `from ${look}`).ts, end = traceEvents.find(e => e.name === `end ${look}`).ts;
if (process.env.RAW) console.log(JSON.stringify(traceEvents.filter(e => e.name === "SelectorStats").slice(0, 2)).slice(0, 900));
const sums = {}, bySheet = {};
for (const e of traceEvents) for (const t of e.name === 'SelectorStats' && e.ts >= from && e.ts <= end ? e.args.selector_stats?.selector_timings ?? e.args.data?.selector_stats?.selector_timings ?? [] : []) {
  const one = sums[t.selector] ??= { us: 0, asked: 0, quick: 0, hit: 0 };
  one.us += t['elapsed (us)']; one.asked += t.match_attempts; one.quick += t.fast_reject_count; one.hit += t.match_count;
}
const all = Object.entries(sums), total = all.reduce((n, [, o]) => n + o.us, 0);
for (const [sel, o] of all) { const at = sheets.findIndex(([, s]) => s.includes(sel)), key = at < 0 ? 'not found' : `${sheets[at][0]}, ${sheets[at][1].length} rules, first ${sheets[at][1][0].slice(0, 90)}`, s = bySheet[key] ??= { ms: 0, asked: 0, hit: 0 }; s.ms += o.us / 1000; s.asked += o.asked; s.hit += o.hit; }
console.log(`${before} to ${look}: ${all.length} selectors, asked ${all.reduce((n, [, o]) => n + o.asked, 0)} times, ${(total / 1000).toFixed(1)} ms with the counting`);
for (const [k, s] of Object.entries(bySheet).sort((a, b) => b[1].ms - a[1].ms).slice(0, 16)) console.log(`${s.ms.toFixed(1).padStart(7)} ms ${String(s.asked).padStart(7)} asked ${String(s.hit).padStart(6)} hit  ${k}`);
for (const [sel, o] of all.sort((a, b) => b[1].us - a[1].us).slice(0, 14)) console.log(`${(o.us / 1000).toFixed(2).padStart(7)} ms ${String(o.asked).padStart(6)} asked, ${o.hit} hit: ${sel.slice(0, 170)}`);
await browser.close();
