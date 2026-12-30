// What a change of look costs from one of the four looks of the base to another, builds of the board in turns: node docs/plans/tk-59/builds.mjs [--rate 6] [--rounds 5] [--parts chart,thread,picked-card] <page> <page> …
// First `python3 ui/gallery/board_build.py --one-file` in each checkout. For each build: the middle time, and of it the styles, the layout and the script; then how often the styles were worked out.
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
const { chromium } = createRequire(new URL('../../../ui/tests/', import.meta.url))('@playwright/test');
const { values: { rate, rounds, parts }, positionals: files } = parseArgs({ allowPositionals: true, options: { rate: { type: 'string', default: '6' }, rounds: { type: 'string', default: '5' }, parts: { type: 'string', default: 'chart,thread,picked-card' } } });
const middle = a => [...a].sort((x, y) => x - y)[a.length >> 1], LOOKS = ['esc', 'grv', 'portfolio', 'rcl'], builds = [];
// each way from one of the four to another one time
const walk = [0, 1, 0, 2, 0, 3, 1, 2, 1, 3, 2, 3, 0].map(i => LOOKS[i]);
for (const file of files) {
  const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`file://${file}?theme=esc&mode=dark`);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {}))));
  await page.waitForTimeout(1500);
  const cpu = await page.context().newCDPSession(page);
  await cpu.send('Performance.enable');
  builds.push({ file, browser, page, cpu });
}
for (const part of parts.split(',')) {
  const all = builds.map(() => ({}));
  for (const { page } of builds) await page.locator(part === 'chart' ? '#grid [data-cell="chart"]' : `.played [data-cell="${part}"]`).evaluate(e => e.scrollIntoView({ block: 'center' }));
  await builds[0].page.waitForTimeout(part === "chart" ? 1500 : 3500);
  for (let round = 0; round <= +rounds; round++) for (const [i, { page, cpu }] of [...builds.entries()].sort((a, b) => round % 2 ? b[0] - a[0] : a[0] - b[0])) {
    await cpu.send('Emulation.setCPUThrottlingRate', { rate: +rate });
    for (const [n, to] of walk.entries()) {
      const get = async () => Object.fromEntries((await cpu.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value])), a = await get();
      const ms = await page.evaluate(async to => { const from = performance.now(); document.querySelector(`#themes [value="${to}"]`).click(); await new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); })); return performance.now() - from; }, to), b = await get();
      if (round && n) (all[i][to] ??= []).push([ms, ...['RecalcStyleDuration', 'LayoutDuration', 'ScriptDuration'].map(k => (b[k] - a[k]) * 1000), b.RecalcStyleCount - a.RecalcStyleCount]);
      await page.waitForTimeout(60);
    }
    await cpu.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  }
  console.log(`${part} in view, CPU ${rate}x, the middle of ${rounds * 3}: ms (styles, layout, script; rounds of styles)`);
  for (const [i, { file }] of builds.entries()) console.log(`  ${file.split('/').at(-1).padEnd(18)}`, LOOKS.map(l => { const m = all[i][l][0].map((_, k) => middle(all[i][l].map(r => r[k])).toFixed(0)); return `${l} ${m[0]} (${m[1]}, ${m[2]}, ${m[3]}; ${m[4]})`.padEnd(32); }).join(''));
}
for (const { browser } of builds) await browser.close();
