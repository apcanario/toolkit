#!/usr/bin/env node
// How long the huge table needs with 10,000 rows, in rcl, in huge-list.html: node docs/plans/ar-18/measure-24.mjs [<rows> ...]     10000 with none; "all": the work table with all of them in the page. VERIFY_CHROMIUM: another Chromium
// Each number is the middle of 5 runs (with "all" one run), in ms, from the call to the picture after it, with the processor as it is, and 4 and 6 times slower (about a cheap phone or an old laptop). While it scrolls: the time from one picture to the next, and how often a person saw a place with no row in it.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), asked = process.argv.slice(2), browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const key = name => `const at = root.activeElement; return () => at.dispatchEvent(new KeyboardEvent('keydown', { key: '${name}', bubbles: true, composed: true, cancelable: true }));`;
const DO = {
  'to the middle': "box.scrollTop = 0; return () => { box.scrollTop = box.scrollHeight / 2; };",
  'a screen on': "return () => { box.scrollTop += box.clientHeight - 60; };",
  'the arrow to the next row': `root.querySelector('tbody [data-tick] input[tabindex="0"]').focus(); ${key('ArrowDown')}`,
  'End, and Home': `root.querySelector('tbody [data-tick] input[tabindex="0"]').focus(); box.dataset.end = box.dataset.end ? '' : 1; const name = box.dataset.end ? 'End' : 'Home', at = root.activeElement; return () => at.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true, cancelable: true }));`,
  'a tick': "const one = [...root.querySelectorAll('tbody [data-tick] input')][12]; return () => one.click();",
  'all ticked, and none': "return () => root.querySelector('thead [data-tick] input').click();",
  'sort by words': "return () => root.querySelector('[data-column=\"customer\"] button').click();",
  'sort by a number': "return () => root.querySelector('[data-column=\"price\"] button').click();",
};
const run = async (rows, slow) => {
  const all = rows === 'all', context = await browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await context.newPage(), cdp = await context.newCDPSession(page), begin = performance.now();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
  await page.goto(`file://${HERE}huge-list.html?size=dense&mode=light&view=table&rows=${all ? 10000 : rows}${all ? '&old=all' : ''}`); await page.evaluate(() => { const r = document.getElementById('host').shadowRoot; Object.assign(window, { root: r, box: r.getElementById('box'), next: () => new Promise(done => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = done; c.port2.postMessage(0); })) }); return window.next().then(window.next); });
  const out = [`the page is there ${Math.round(performance.now() - begin)}`];
  for (const [name, prepare] of Object.entries(DO)) {
    if (all && !['a tick', 'the arrow to the next row', 'sort by a number'].includes(name)) continue; // each takes seconds
    const times = [];
    for (let i = 0; i < (all ? 1 : 5); i++) times.push(await page.evaluate(`(async () => { const go = (() => { ${prepare} })(); await next(); await next(); const from = performance.now(); go(); await new Promise(done => setTimeout(done)); await next(); return performance.now() - from; })()`));
    out.push(`${name} ${Math.round(times.sort((a, b) => a - b)[times.length >> 1])}`);
  }
  // 80 pictures, each 180 px on: the time between two pictures (the fourth longest), and holes
  const long = await page.evaluate(async many => {
    box.scrollTop = 0; await next(); const gaps = []; let holes = 0, last = performance.now();
    for (let i = 0; i < many; i++) {
      box.scrollTop += 180; await new Promise(requestAnimationFrame); const now = performance.now(); gaps.push(now - last); last = now;
      const b = box.getBoundingClientRect(), head = root.querySelector('thead th').getBoundingClientRect().bottom;
      if (![head + 4, (head + b.bottom) / 2, b.bottom - 20].every(y => root.elementFromPoint(b.left + 200, y)?.closest('tbody tr'))) holes++;
    }
    return { gap: Math.round(gaps.sort((a, b) => b - a)[3]), holes };
  }, all ? 10 : 80);
  const said = `${rows} rows, ${slow === 1 ? 'the processor as it is' : `${slow} times slower`}: ${out.join('; ')}; a picture while it scrolls ${long.gap}; holes ${long.holes} of ${all ? 10 : 80}; ${await page.evaluate(() => root.querySelectorAll('*').length)} elements`;
  await context.close();
  return said;
};
// one after the other: two at a time would take the processor from each other
for (const rows of asked.length ? asked : [10000]) for (const slow of rows === 'all' ? [1, 4] : [1, 4, 6]) console.log(await run(rows, slow));
await browser.close();
