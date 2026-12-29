// When does the finger that comes after a throw count as a tap? No part, no library: a bare button on a long page, and only two waits differ.
//   node docs/plans/tk-47/throw.mjs
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const html = '<!doctype html><meta name="viewport" content="width=device-width"><style>body { margin: 0; height: 3000px } #box { display: block; width: 390px; height: 1500px }</style><button id="box"></button><script>window.clicks = 0; box.onclick = () => clicks++; window.speed = 0; let y = 0, t = 0; const run = now => { speed = Math.round((scrollY - y) / (now - t) * 1000); y = scrollY; t = now; requestAnimationFrame(run); }; requestAnimationFrame(run); addEventListener("touchstart", () => { window.at = { y: Math.round(scrollY), speed }; });</script>';
for (const [last, gap] of [[16, 0], [16, 100], [16, 300], [16, 600], [16, 1000], [16, 1500], [16, 3000], [60, 0], [120, 0], [250, 0]]) for (let turn = 0; turn < 2; turn++) {
  const page = await (await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 700 } })).newPage();
  await page.setContent(html);
  const cdp = await page.context().newCDPSession(page), send = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x: 170, y }] });
  await send('touchStart', 400); for (let i = 1; i <= 10; i++) { await send('touchMove', 400 - 18 * i); await page.waitForTimeout(i < 10 ? 16 : last); } await send('touchEnd');
  const left = await page.evaluate(() => Math.round(scrollY));
  await page.waitForTimeout(gap); await send('touchStart', 300); await send('touchEnd'); await page.waitForTimeout(200);
  const at = await page.evaluate(() => window.at);
  console.log(`the finger rests ${last} ms at the end, the next one comes ${gap} ms after`.padEnd(75), `scrolled ${left} -> ${at.y} px, ${at.speed} px/s then:`, await page.evaluate(() => clicks) ? 'a click' : 'no click');
  await page.context().close();
}
await browser.close();
