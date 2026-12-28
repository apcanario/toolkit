#!/usr/bin/env node
// How long the work table needs, in rcl, in work-table.html: node docs/plans/ar-18/measure-9.mjs [<rows> ...]     500 with none. VERIFY_CHROMIUM: another Chromium
// Each line is the middle of 5 runs, in ms, from the call to the picture after it, with the processor as it is and 4 times slower (about a cheap phone or an old laptop).
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), sizes = process.argv.slice(2).map(Number), browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const DO = {
  'the rows come': () => { window.show('none'); return () => window.show('done'); },
  'sort by a number': () => () => window.root.querySelectorAll('#grid thead button')[9].click(),
  'sort by words': () => () => window.root.querySelectorAll('#grid thead button')[0].click(),
  'whole words, and back': () => () => window.root.getElementById('whole').click(),
  'the menu of a row opens': () => () => window.root.querySelector('#rows [data-act] button').click(),
  'the arrow to the next row': () => { window.root.querySelector('#rows [data-act] button').focus(); return () => window.root.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })); },
  'a row goes': () => () => window.root.querySelector('#rows tr').remove(),
};
for (const rows of sizes.length ? sizes : [500]) for (const slow of [1, 4]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), cdp = await page.context().newCDPSession(page);
  await page.goto(`file://${HERE}work-table.html?size=dense&mode=light&rows=${rows}`); await page.evaluate(() => { window.root = document.getElementById('host').shadowRoot; return document.fonts.ready; }); await page.waitForTimeout(500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
  const out = [];
  for (const [name, prepare] of Object.entries(DO)) {
    const times = [];
    for (let i = 0; i < 5; i++) { times.push(await page.evaluate(`(async () => { const next = () => new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = done; c.port2.postMessage(0); })), go = (${prepare})(); await next(); await next(); await next(); const from = performance.now(); go(); await new Promise(done => setTimeout(done)); await next(); return performance.now() - from; })()`)); await page.keyboard.press('Escape'); await page.waitForTimeout(50); }
    out.push(`${name} ${Math.round(times.sort((a, b) => a - b)[2])}`);
  }
  // a stroke down through the rows: the longest time between two pictures
  const long = await page.evaluate(async () => { const box = window.root.getElementById('box'), gaps = []; let last = performance.now(); for (let i = 0; i < 60; i++) { box.scrollTop += 180; await new Promise(requestAnimationFrame); const now = performance.now(); gaps.push(now - last); last = now; } return gaps.sort((a, b) => b - a)[2]; });
  console.log(`${rows} rows, 20 columns, ${slow === 1 ? 'the processor as it is' : `${slow} times slower`}: ${out.join('; ')}; a picture while it scrolls ${Math.round(long)}; ${await page.evaluate(() => window.root.querySelectorAll('*').length)} elements`);
  await page.close();
}
await browser.close();
