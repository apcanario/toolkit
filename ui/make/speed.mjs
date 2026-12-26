#!/usr/bin/env node
// Does an effect make a phone slow? A finger drags over the cards and on a slider for two seconds, with the CPU 4 times slower.
//   node ui/make/speed.mjs [address ...]       with none: each effect at its most, on a look with many layers. First python3 ui/make/build.py
// Main thread for one frame (scripts, styles, layout, paint lists): the limit is 16.7 ms. The time between two frames is said too; with no graphics card, as here, a phone is quicker in drawing than this machine.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { read, write } from './kit.js';
import { bare } from './pack.js';

const data = JSON.parse(readFileSync(new URL('out/data.json', import.meta.url), 'utf8')), own = process.argv.slice(2);
const list = own.length ? own : ['look=esc', 'look=esc&tilt=10', 'look=esc&depth=floating&height=10&shadow=long&strength=10&tilt=10', 'look=wado&surface=glass&blend=two&shadow=glow&strength=10&edge=10&tilt=10', 'look=fantasy&surface=paper&shadow=soft&strength=10&tilt=10&thick=8', 'look=rlx&surface=lines&lean=10&tilt=10&shadow=coloured', 'look=tube&surface=metal&depth=raised&tilt=10&motion=springy', 'look=starter&depth=floating&shadow=glow&strength=10&tilt=10&surface=gloss&blend=two'];
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
let slow = 0;
for (const text of list) {
  const kit = read(text), context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  await page.setContent(`${bare(data, kit, data.shown)}<script>${data.tilt}</script>`);
  await page.waitForTimeout(300);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Performance.enable');
  const busy = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value])).TaskDuration;
  const drag = async (x, y, wide, high) => {
    await page.evaluate(() => { window.frames_ = []; const step = t => { frames_.push(t); window.go = requestAnimationFrame(step); }; window.go = requestAnimationFrame(step); });
    const from = await busy(), end = Date.now() + 2000;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 0; Date.now() < end; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + wide * Math.sin(i / 9), y: y + high * Math.sin(i / 14) }] }); await new Promise(r => setTimeout(r, 12)); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const times = await page.evaluate(() => { cancelAnimationFrame(window.go); return frames_; }), gaps = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b);
    return { work: (await busy() - from) * 1000 / times.length, middle: gaps[gaps.length >> 1], late: gaps[Math.floor(gaps.length * .95)] };
  };
  const range = page.locator('[data-part="slider"] input').first();
  await page.evaluate(() => { for (const el of document.querySelectorAll('[data-cell]')) el.style.touchAction = 'none'; }); // a real finger that goes across does not scroll
  const card = await drag(195, 200, 120, 90);
  await range.scrollIntoViewIfNeeded();
  const box = await range.boundingBox(), slider = await drag(box.x + box.width * .6, box.y + box.height / 2, box.width * .3, 0);
  const leant = await page.evaluate(() => document.querySelector('[data-cell][style*="--tilt"]') !== null);
  if (!!kit.tilt !== leant) { console.log('the drag did not reach a card'); slow++; }
  const say = r => `${r.work.toFixed(1)} ms of work, ${r.middle.toFixed(1)} between frames, the worst twentieth ${r.late.toFixed(1)}`;
  if (card.work > 16.7 || slider.work > 16.7) slow++;
  console.log(`${write(kit)}\n   over a card: ${say(card)}\n   on a slider: ${say(slider)}`);
  await context.close();
}
await browser.close();
process.exitCode = slow ? 1 : 0;
