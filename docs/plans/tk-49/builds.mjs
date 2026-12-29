// Builds of the board against each other, in turns: node docs/plans/tk-49/builds.mjs <rate> <rounds> <page> <page> …
// The chart in view. Each look after the one before it in the list, as the test has it; then each look that draws a chart straight after each other one that does (a person who goes to and fro).
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../../../ui/tests/', import.meta.url))('@playwright/test');
const [rate, rounds, ...files] = process.argv.slice(2), middle = a => [...a].sort((x, y) => x - y)[a.length >> 1], CHARTED = ['esc', 'grv', 'portfolio', 'rcl'], builds = [];
for (const file of files) {
  const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`file://${file}?theme=esc&mode=dark`);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {}))));
  await page.waitForTimeout(1500);
  await page.locator('#grid [data-cell="chart"]').evaluate(e => e.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(1500);
  builds.push({ file, browser, page, cpu: await page.context().newCDPSession(page), times: {} });
}
const looks = await builds[0].page.evaluate(() => [...document.querySelectorAll('#themes [value]')].map(e => e.value)), way = [...looks.slice(1), looks[0]].map(to => ['', to]);
for (const a of CHARTED) for (const b of CHARTED) if (a !== b) way.push([null, a], [a, b]);
for (let round = 0; round <= +rounds; round++) for (const { page, cpu, times } of round % 2 ? [...builds].reverse() : builds) {
  await cpu.send('Emulation.setCPUThrottlingRate', { rate: +rate });
  const own = await page.evaluate(async way => {
    const frame = () => new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); })), out = {};
    for (const [from, to] of way) { const at = performance.now(); document.querySelector(`#themes [value="${to}"]`).click(); await frame(); if (from !== null) out[from ? `${from} > ${to}` : to] = performance.now() - at; await new Promise(done => setTimeout(done, 60)); }
    return out;
  }, way);
  await cpu.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  if (round) for (const k in own) (times[k] ??= []).push(own[k]);
}
console.log('ms, the middle of', rounds, 'rounds:', files.join('  |  '));
for (const k in builds[0].times) if (CHARTED.includes(k.split(' ').at(-1))) console.log(k.padEnd(18), builds.map(b => middle(b.times[k]).toFixed(0).padStart(5)).join(''));
for (const { browser } of builds) await browser.close();
