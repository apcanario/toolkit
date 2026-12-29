// Builds of the board against each other: each in a browser of its own, the rounds in turns, so a slow moment of the machine meets all of them. It says what two runs of the test cannot, for runners differ by more than a repair does.
// node docs/plans/tk-45/builds.mjs <part in view> <CPU rate> <rounds> <page> <page> …   (out/switchboard.html of each build, by its whole path)
import { chromium } from '@playwright/test';

const [seen, rate, rounds, ...files] = process.argv.slice(2), builds = [], middle = all => [...all].sort((a, b) => a - b)[all.length >> 1];
for (const file of files) {
  const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`file://${file}?theme=esc&mode=dark`);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
  await page.waitForTimeout(1200);
  await page.locator(`.played [data-cell="${seen}"]`).evaluate(e => e.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(3000);
  builds.push({ file, browser, page, cpu: await page.context().newCDPSession(page), times: {} });
}
// the first round warms the page
for (let round = 0; round <= +rounds; round++) for (const { page, cpu, times } of round % 2 ? [...builds].reverse() : builds) {
  await cpu.send('Emulation.setCPUThrottlingRate', { rate: +rate });
  const own = await page.evaluate(async () => {
    const frame = () => new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); })), looks = [...document.querySelectorAll('#themes [value]')].map(e => e.value), out = {};
    for (const look of [...looks.slice(1), looks[0]]) { const from = performance.now(); document.querySelector(`#themes [value="${look}"]`).click(); await frame(); out[look] = performance.now() - from; await new Promise(done => setTimeout(done, 60)); }
    return out;
  });
  await cpu.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  if (round) for (const look in own) (times[look] ??= []).push(own[look]);
}
for (const { file, browser, times } of builds) { const each = Object.values(times).map(middle); console.log(`${seen}  ${file}: middle look ${middle(each).toFixed(0)}, worst look ${Math.max(...each).toFixed(0)}`); await browser.close(); }
