// What a change of look does in its frame, by kind of work, from a trace: node docs/plans/tk-44/frame.mjs [part in view] [CPU rate] [rounds] [page]
// Build the page first: python3 ui/gallery/board_build.py --one-file
import { chromium } from '@playwright/test';

const [seen = 'picked-card', rate = '6', rounds = '3', file = new URL('../../../ui/gallery/out/switchboard.html', import.meta.url).href] = process.argv.slice(2);
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(`${file}?theme=esc&mode=dark`);
await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
await page.waitForTimeout(1500);
await page.locator(`.played [data-cell="${seen}"]`).evaluate(e => e.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(3500);
const cpu = await page.context().newCDPSession(page), events = [];
cpu.on('Tracing.dataCollected', e => events.push(...e.value));
await cpu.send('Emulation.setCPUThrottlingRate', { rate: +rate });
await cpu.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'blink.user_timing', 'v8', 'disabled-by-default-devtools.timeline'] } });
await page.evaluate(async rounds => {
  const frame = () => new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); })), names = [...document.querySelectorAll('#themes [value]')].map(e => e.value);
  for (let round = 0; round <= rounds; round++) for (const name of [...names.slice(1), names[0]]) {
    const from = performance.now();
    document.querySelector(`#themes [value="${name}"]`).click();
    performance.mark('clicked');
    await frame();
    if (round) performance.measure(`swap ${name}`, { start: from });
    await new Promise(done => setTimeout(done, 60));
  }
}, +rounds);
const over = new Promise(done => cpu.once('Tracing.tracingComplete', done));
await cpu.send('Tracing.end');
await over;
await browser.close();
const KINDS = { UpdateLayoutTree: 'styles', Layout: 'layout', PrePaint: 'prepaint', Paint: 'paint', Layerize: 'layerize', Commit: 'commit', MajorGC: 'gc', MinorGC: 'gc', EventDispatch: 'click' }, by = {};
const begins = events.filter(e => e.ph === 'b' && e.name.startsWith('swap ')), ends = events.filter(e => e.ph === 'e' && e.name.startsWith('swap ')).sort((a, b) => a.ts - b.ts);
for (const b of begins) {
  const end = ends.find(e => e.name === b.name && e.ts > b.ts).ts, sum = { all: (end - b.ts) / 1000, nodes: 0 };
  for (const e of events) if (e.ph === 'X' && e.tid === b.tid && e.pid === b.pid && e.ts >= b.ts && e.ts < end && KINDS[e.name] && (e.name !== 'EventDispatch' || e.args.data?.type === 'click')) { sum[KINDS[e.name]] = (sum[KINDS[e.name]] ?? 0) + e.dur / 1000; if (e.name === 'UpdateLayoutTree') sum.nodes += e.args.elementCount ?? 0; }
  (by[b.name.slice(5)] ??= []).push(sum);
}
const middle = all => all.sort((a, b) => a - b)[all.length >> 1];
console.log(`${seen} in view, CPU ${rate}x, the middle of ${rounds}, ms (nodes: elements whose styles were worked out; click holds the script)`);
console.table(Object.fromEntries(Object.entries(by).map(([name, all]) => [name, { ...Object.fromEntries(['all', 'click', 'styles', 'nodes', 'layout', 'prepaint', 'paint', 'layerize', 'commit', 'gc'].map(k => [k, Math.round(middle(all.map(s => s[k] ?? 0)))])), worst: Math.round(Math.max(...all.map(s => s.all))) }])));
