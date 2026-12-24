// Without data-swipe a radar and a bloom do what they did before: the files of a commit from before the option and those of now get the same input, and both logs are compared.
//   node docs/plans/lib-swipe/equal.mjs [81103dd] [seeds]     CONTROL=1: the old files against themselves. Needs the commit in the clone, and Chromium (VERIFY_CHROMIUM)
// The input: real touch through the browser (one to three fingers: taps, slow strokes, throws, long holds), a mouse, and the keys. The log: each event that reaches the page with its place, if a touchmove was
// held back, each partchange with what it says and in the task of which event, the state after each step, the focus, and how far the page scrolled.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const ROOT = new URL('../../../', import.meta.url), OLD = process.argv[2] ?? '81103dd', SEEDS = +(process.argv[3] ?? 4), STEPS = 45;
const now = process.env.CONTROL ? path => old(path) : path => readFileSync(new URL(`ui/lib/${path}`, ROOT), 'utf8'), old = path => execFileSync('git', ['show', `${OLD}:ui/lib/${path}`], { cwd: ROOT, encoding: 'utf8' });
const html = read => `<!doctype html><meta name="viewport" content="width=device-width"><style>${read('instruments/radar.css')}${read('instruments/bloom.css')} body { margin: 0; min-height: 3000px } .box { width: 330px; height: 330px; margin: 10px 20px }</style>
  <button id="plain">plain</button>${['radar', 'bloom'].map(p => `<div class="box">${read(`instruments/${p}.html`)}</div>`).join('')}<script type="module">
  import * as radar from '/instruments/radar.js'; import * as bloom from '/instruments/bloom.js'; import { mount } from '/core.js';
  const log = window.log = [], parts = [...document.querySelectorAll('[data-part]')]; let task = '';
  for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'touchmove', 'touchend', 'mousedown', 'click', 'keydown', 'input', 'focusin', 'contextmenu']) addEventListener(type, e => { task = type; if (type !== 'touchmove') log.push(type + ' ' + (e.target.dataset?.el ?? e.target.id ?? e.target.nodeName) + ' ' + Math.round(e.clientX ?? 0) + ' ' + Math.round(e.clientY ?? 0)); }, true);
  addEventListener('touchmove', e => log.push('touchmove held ' + e.defaultPrevented));
  addEventListener('partchange', e => { const { item, ...rest } = e.detail; log.push('partchange in ' + task + ' ' + JSON.stringify(rest) + ' ' + item.dataset.el); });
  bloom.feed(parts[1], () => ({ w: 330, h: 330, turn: 2.5, length: 1, stages: 6, lines: 4, low: 0, high: 100, at: () => [20, 40, 60, 80] })); mount(document);
  window.state = () => [window.went, document.activeElement.getAttribute('aria-label'), ...[...document.querySelectorAll('[data-el="mark"]')].map(m => m.ariaPressed + m.tabIndex), JSON.stringify(bloom.chosenOf(parts[1])), ...[...document.querySelectorAll('input')].map(i => i.value + i.ariaValueText + i.disabled + i.tabIndex)].join(' '); window.ready = true;</script>`;
const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

async function run(browser, read, seed) {
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 720 } });
  await page.route('http://equal.test/**', r => { const path = new URL(r.request().url()).pathname.slice(1); return path === 'page.html' ? r.fulfill({ contentType: 'text/html', body: html(read) }) : r.fulfill({ contentType: path.endsWith('.js') ? 'text/javascript' : 'text/plain', body: path.endsWith('.js') ? read(path) : '' }); });
  await page.goto('http://equal.test/page.html'); await page.waitForFunction('window.ready');
  const cdp = await page.context().newCDPSession(page), send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points }), rnd = dice(seed), out = [];
  const place = () => ({ x: 10 + rnd() * 360, y: 20 + rnd() * 680 }), wait = ms => page.waitForTimeout(ms);
  for (let i = 0; i < STEPS; i++) {
    const kind = rnd(), what = kind < 0.35 ? 'tap' : kind < 0.6 ? 'stroke' : kind < 0.7 ? 'hold' : kind < 0.8 ? 'mouse' : 'keys';
    if (what === 'keys') for (let k = 0; k < 4; k++) await page.keyboard.press(['Tab', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'Space', 'Enter', 'Home', 'End'][rnd() * 9 | 0]);
    else if (what === 'mouse') { const a = place(), b = rnd() < 0.5 ? a : place(); await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 3 }); await page.mouse.up(); }
    else {
      const points = Array.from({ length: rnd() < 0.7 ? 1 : 2 + (rnd() * 2 | 0) }, (_, id) => ({ id, ...place() }));
      for (let n = 1; n <= points.length; n++) await send('touchStart', points.slice(0, n));
      if (what === 'hold') await wait(620);
      if (what === 'stroke') { const dx = (rnd() - 0.5) * 300, dy = (rnd() - 0.5) * 300, rest = rnd() < 0.7; for (let n = 1; n <= 6; n++) { await send('touchMove', points.map(p => ({ id: p.id, x: p.x + dx * n / 6, y: p.y + dy * n / 6 }))); await wait(16); } if (rest) await wait(150); }
      await send('touchEnd', []);
    }
    // the next step begins when the page stands, at its top, and no throw is left (it would take a tap away, sooner or later)
    await page.evaluate(async () => { const frame = () => new Promise(requestAnimationFrame); await new Promise(r => setTimeout(r, 90)); for (let still = 0, was = -1; still < 5; await frame()) { still = scrollY === was ? still + 1 : 0; was = scrollY; } window.went = scrollY > 0; scrollTo(0, 0); await frame(); await frame(); });
    if (what === 'stroke') await wait(500);
    const { log, state } = await page.evaluate(() => { const log = window.log.splice(0); return { log, state: window.state() }; });
    // how many moves of a stroke come into one frame is of chance: a row of equal ones is one line
    out.push(`${i} ${what}`, ...log.filter((line, j) => line !== log[j - 1]), state);
  }
  await page.close();
  return out;
}
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
let bad = 0, changes = 0, lines = 0;
await Promise.all(Array.from({ length: SEEDS }, async (_, s) => {
  const [a, b] = [await run(browser, old, s + 1), await run(browser, now, s + 1)], at = a.findIndex((line, i) => line !== b[i]);
  lines += a.length; changes += a.filter(l => l.startsWith('partchange')).length;
  if (at >= 0 || a.length !== b.length) { bad++; console.log(`seed ${s + 1}, line ${at}:\n  before ${a.slice(at - 2, at + 2).join('\n         ')}\n  now    ${b.slice(at - 2, at + 2).join('\n         ')}`); }
}));
await browser.close();
console.log(`${SEEDS} rows of ${STEPS} steps, ${lines} lines, ${changes} partchange: ${bad ? `${bad} differ` : 'equal'}`);
process.exitCode = bad ? 1 : 0;
