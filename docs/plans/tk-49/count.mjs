// What a change of look costs with one tile of the board in view: node docs/plans/tk-49/count.mjs [cell] [rate] [rounds] [file]
// First `python3 ui/gallery/board_build.py --one-file`. For each look: the middle time, the script and the forced layout in it, and how many elements had their style worked out.
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../../../ui/tests/', import.meta.url))('@playwright/test');
const [cell = 'chart', rate = 6, rounds = 3, file = new URL('../../../ui/gallery/out/switchboard.html', import.meta.url).pathname] = process.argv.slice(2);
const middle = a => [...a].sort((x, y) => x - y)[a.length >> 1];
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(`file://${file}?theme=esc&mode=dark`);
await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {}))));
await page.waitForTimeout(1500);
await page.locator(`#grid [data-cell="${cell}"]`).first().evaluate(e => e.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(2000);
console.log('in view:', await page.evaluate(() => [...document.getElementById('grid').shadowRoot.querySelectorAll('[data-cell]')].filter(e => { const r = e.getBoundingClientRect(); return r.height && r.bottom > 0 && r.top < innerHeight; }).map(e => `${e.dataset.cell} ${e.querySelectorAll('*').length}`).join(', ')));
const cpu = await page.context().newCDPSession(page);
await cpu.send('Emulation.setCPUThrottlingRate', { rate: +rate });
await cpu.send('Performance.enable');
const looks = await page.evaluate(() => [...document.querySelectorAll('#themes [value]')].map(e => e.value)), out = {};
const swap = look => page.evaluate(async look => {
  const frame = () => new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); }));
  const from = performance.now(); document.querySelector(`#themes [value="${look}"]`).click(); const click = performance.now() - from; await null; await null; await new Promise(d => queueMicrotask(d)); const micro = performance.now() - from; await frame(); return [performance.now() - from, click, micro];
}, look);
for (let round = 0; round <= +rounds; round++) for (const look of [...looks.slice(1), looks[0]]) {
  const get = async () => Object.fromEntries((await cpu.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const a = await get(), [ms, click, micro] = await swap(look), b = await get();
  await page.waitForTimeout(80);
  if (round) (out[look] ??= []).push([ms, click, micro, b.LayoutCount - a.LayoutCount, b.RecalcStyleCount - a.RecalcStyleCount, (b.LayoutDuration - a.LayoutDuration) * 1000, (b.RecalcStyleDuration - a.RecalcStyleDuration) * 1000, (b.ScriptDuration - a.ScriptDuration) * 1000]);
}
console.log('look'.padEnd(11), ['whole', 'tap', 'micro', 'layouts', 'styles', 'lay ms', 'style ms', 'script ms'].map(s => s.padStart(9)).join(''));
for (const [look, all] of Object.entries(out)) console.log(look.padEnd(11), all[0].map((_, i) => middle(all.map(r => r[i])).toFixed(0).padStart(9)).join(''));
await browser.close();
