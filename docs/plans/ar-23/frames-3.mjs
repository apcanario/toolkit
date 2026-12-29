#!/usr/bin/env node
// How a large page moves on a slow machine: a page of 12,000 words in a stage, nearer by 200 %, pulled by the mouse for 120 frames, and then the wheel with Ctrl, at CPU 6x. Chromium alone.
//   node docs/plans/ar-23/frames-3.mjs [<rate>]     VERIFY_CHROMIUM: another Chromium
// Three ways to write the place: that of stage.js; the names of zoom.js on the work, as large-picture and compare write them on a picture; and that of stage.js with no sheet of its own for the graphics chip.
// It says for each: the longest time from one frame to the next, how many took more than 50 ms, the middle and the longest work of the page for one frame, and how many elements get their styles worked out anew in it.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const LIB = new URL('../../../ui/lib/', import.meta.url), rate = +(process.argv[2] ?? 6), read = f => readFileSync(new URL(f, LIB), 'utf8');
const words = 'the roof was looked at on four days in march from the yard and floor under it'.split(' '), PAGE = `<article style="width: 1200px; padding: 40px; font: 11px/1.4 serif; background: #fff">${Array.from({ length: 12000 }, (_, i) => `<span>${words[i % words.length]}</span>`).join(' ')}</article>`;
const STAGE = read('parts/stage.html').replace(/<img [^>]*>/, () => PAGE);
const OLD = { from: 'work.style.translate = `${v.x}px ${v.y}px`;', to: "for (const [name, value] of [['--picture-x', `${v.x}px`], ['--picture-y', `${v.y}px`]]) work.style.setProperty(name, value);" };
const WAYS = { 'as stage.js': {}, 'by names that go down': { js: OLD, css: '[data-el="work"] { translate: var(--picture-x) var(--picture-y); }' }, 'no sheet of its own': { css: '[data-part="stage"] [data-el="work"][data-el] { will-change: auto !important; }' } };
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), middle = all => [...all].sort((a, b) => a - b)[all.length >> 1];
console.log(`CPU ${rate}x, ${browser.version()}`);
for (const [name, { js, css = '' }] of Object.entries(WAYS)) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  page.on('pageerror', e => { throw e; });
  await page.route('http://stage.test/**', r => { const f = new URL(r.request().url()).pathname.slice(1); if (f === 'page.html') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><style>${read('lib.css')}${read('stage.css')}${css} body { margin: 0 } [data-el="view"] { background: #ddd }</style>${STAGE}<script type="module">import * as stage from './stage.js'; import { mount } from './core.js'; mount(document); window.el = document.querySelector('[data-part="stage"]'); stage.place(el, { zoom: 2 }); window.ready = true;</script>` }); let body = read(f); if (js && f === 'stage.js') { if (!body.includes(js.from)) throw new Error('nothing to change'); body = body.replace(js.from, () => js.to); } return r.fulfill({ contentType: 'text/javascript', body }); });
  await page.goto('http://stage.test/page.html'); await page.waitForFunction(() => window.ready); await page.waitForTimeout(500);
  const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  for (const [what, hand] of [['pulled', i => ['mouseMoved', { x: 600 + 200 * Math.sin(i / 12), y: 300 + 150 * Math.sin(i / 9), button: 'left', buttons: 1 }]], ['nearer', i => ['mouseWheel', { x: 600, y: 300, deltaX: 0, deltaY: i % 60 < 30 ? -4 : 4, modifiers: 2 }]]]) {
    await page.mouse.move(600, 300);
    await browser.startTracing(page, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
    await page.evaluate(() => { window.at = []; window.on = true; const go = t => { at.push(t); if (on) requestAnimationFrame(go); }; requestAnimationFrame(go); });
    if (what === 'pulled') await page.mouse.down();
    for (let i = 0; i < 120; i++) { const [type, rest] = hand(i); void cdp.send('Input.dispatchMouseEvent', { type, ...rest }).catch(() => {}); await new Promise(done => setTimeout(done, 16)); }
    if (what === 'pulled') await page.mouse.up();
    await page.waitForTimeout(400);
    const at = await page.evaluate(() => { window.on = false; return window.at; }), trace = JSON.parse((await browser.stopTracing()).toString()).traceEvents;
    const gaps = at.slice(1).map((t, i) => t - at[i]), of = n => trace.filter(e => e.name === n && e.ph === 'X'), main = of('UpdateLayoutTree')[0]?.tid;
    const styles = of('UpdateLayoutTree').map(e => e.args.elementCount ?? 0), frames = of('RunTask').filter(e => e.tid === main).map(e => e.dur / 1000).filter(d => d > 1);
    console.log(`${name}, ${what}: longest frame ${Math.round(Math.max(...gaps))} ms, over 50 ms: ${gaps.filter(g => g > 50).length} of ${gaps.length}; work of the page: middle ${middle(frames)?.toFixed(1)}, longest ${Math.max(...frames).toFixed(0)} ms; styles for ${middle(styles)} elements, at the most ${Math.max(...styles)}`);
  }
  await page.close();
}
await browser.close();
