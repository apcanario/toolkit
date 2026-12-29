#!/usr/bin/env node
// A page strip with 200 pages on a slow machine, CPU 6x, in Chromium: how long it takes to be there, a drag of 120 steps with a scroll, all ticked, a move from one end to the other, a turn of all, a delete and the way back.
//   node docs/plans/ar-23/frames-5.mjs [<rate> [<pages>]]     VERIFY_CHROMIUM: another Chromium
// It says for each: the time until the next frame is painted; for the drag the longest time from one frame to the next, and how many took more than 50 ms.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const rate = +(process.argv[2] ?? 6), pages = +(process.argv[3] ?? 200), HERE = fileURLToPath(new URL('.', import.meta.url)), browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
console.log(`CPU ${rate}x, ${browser.version()}, ${pages} pages`);
for (const look of ['rcl', 'esc']) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } }); page.setDefaultTimeout(15000); page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}pages-sign.html?look=${look}&mode=light&size=dense&pages=${pages}`); await page.waitForSelector('#host[data-ready]', { state: 'attached' }); await page.waitForTimeout(500);
  const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  /** From the press until the frame after it is there. */
  const act = async (name, code) => { const ms = await page.evaluate(`(async () => { const root = document.getElementById('host').shadowRoot, strip = root.querySelector('[data-part="page-strip"]'), of = n => strip.querySelector('[data-el="' + n + '"]'); const t = performance.now(); ${code}; await new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = done; c.port2.postMessage(0); })); return performance.now() - t; })()`); console.log(`${look}: ${name} ${Math.round(ms)} ms`); await page.waitForTimeout(150); };
  await act('one page to the other end', `of('place').value = ${pages}; of('go').click()`); await act('back again', "of('undo').click()");
  await act('all ticked', "of('every').click()"); await act('all turned', "of('right').click()"); await act('none ticked', "of('every').click()"); await act('one tick', "of('tick').click()"); await act('one deleted', "of('delete').click()"); await act('and back', "of('undo').click()");
  const b = await page.locator('[data-el="page"]').nth(8).boundingBox(); await page.mouse.move(b.x + 40, b.y + 40); await page.mouse.down();
  await page.evaluate(() => { window.at = []; window.on = true; const go = t => { at.push(t); if (on) requestAnimationFrame(go); }; requestAnimationFrame(go); });
  for (let i = 0; i < 180; i++) { void cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 600 + 400 * Math.sin(i / 14), y: i < 120 ? 450 + 200 * Math.sin(i / 11) : 890, button: 'left', buttons: 1 }).catch(() => {}); await new Promise(done => setTimeout(done, 16)); } // the last third at the foot of the window: the page scrolls
  const at = await page.evaluate(() => { window.on = false; return window.at; }), gaps = at.slice(1).map((t, i) => t - at[i]), y = await page.evaluate(() => scrollY); await page.mouse.up();
  console.log(`${look}: dragged, and scrolled by ${Math.round(y)} px: longest frame ${Math.round(Math.max(...gaps))} ms, over 50 ms: ${gaps.filter(g => g > 50).length} of ${gaps.length}`); await page.close();
}
await browser.close();
