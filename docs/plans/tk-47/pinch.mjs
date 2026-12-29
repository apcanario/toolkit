// What makes a pinch of the test larger or smaller. No part, no library: a bare page, the same eight moves, and only the wait between two moves differs.
//   node docs/plans/tk-47/pinch.mjs
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const html = '<!doctype html><meta name="viewport" content="width=device-width"><style>body { margin: 0; height: 3000px } #box { height: 340px; touch-action: pan-y pinch-zoom }</style><div id="box"></div><script>window.spans = []; addEventListener("touchmove", e => { const [a, b] = e.touches; spans.push(Math.round(Math.abs(b.screenY - a.screenY) + Math.abs(b.screenX - a.screenX))); }); </script>';
for (const [axis, at] of [["up and down", d => [[180, 180 - d], [180, 180 + d]]], ["across", d => [[180 - d, 180], [180 + d, 180]]]]) for (const [way, far] of [['even', i => i / 8], ['wide at the end', i => i < 8 ? i / 14 : 1]]) for (const [name, between] of [['no wait', async () => {}], ['two frames after each move', page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))], ['100 ms after each move', page => page.waitForTimeout(100)], ['100 ms after the fourth move', (page, i) => i === 4 && page.waitForTimeout(100)]]) for (let turn = 0; turn < 2; turn++) {
  const page = await (await browser.newContext({ hasTouch: true })).newPage();
  await page.setContent(html);
  const cdp = await page.context().newCDPSession(page); let time = Date.now() / 1000;
  const send = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, timestamp: time += 0.012, touchPoints: points.map(([x, y], id) => ({ id, x, y })) });
  await send('touchStart', at(10)[0]); await send('touchStart', ...at(10));
  for (let i = 1; i <= 8; i++) { await send('touchMove', ...at(10 + 90 * far(i))); await between(page, i); }
  await send('touchEnd'); await page.waitForTimeout(400);
  console.log(axis.padEnd(12), way.padEnd(16), name.padEnd(30), (await page.evaluate(() => visualViewport.scale)).toFixed(3), 'the page heard, px between the fingers:', (await page.evaluate(() => spans)).join(' '));
  await page.context().close();
}
await browser.close();
