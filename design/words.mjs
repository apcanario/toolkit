#!/usr/bin/env node
// A word in a control keeps its distance from the edge of that control, at each width of the screen. The numbers are `words` in contract.json.
//   node design/words.mjs <page of parts.html> <look>...      one JSON list: { look, part, control, word, side, px, widths }
// The edge is the box of the control, painted or not: there the pointer, the press and the mark of the focus have their end.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { openLayer, openParts, resize } from './parts.mjs';

const { edge: EDGE, from, phone, to, step, also } = JSON.parse(readFileSync(new URL('contract.json', import.meta.url), 'utf8')).words;
const WIDTHS = [...new Set([...Array.from({ length: phone - from + 1 }, (_, i) => from + i), ...Array.from({ length: Math.ceil((to - phone) / step) }, (_, i) => phone + i * step), ...also, to])].sort((a, b) => a - b);
// the sheet, the note and the other states: fewer widths
const SOME = WIDTHS.filter((w, i) => w > phone ? i % 6 === 0 : w % 10 === 0 || w === 375 || w === 393 || w === 412).concat(to);
const [file, ...looks] = process.argv.slice(2);

/** In the page: every word that is nearer than `need` to a side of its control. */
function near(need) {
  const root = document.getElementById('grid').shadowRoot, pen = document.createElement('canvas').getContext('2d'), out = [];
  const seen = el => el.getClientRects().length && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  /** The top and the foot of the letters: the line box is higher than they are. */
  const ink = (s, text, r) => {
    pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const m = pen.measureText(s.textTransform === 'uppercase' ? text.toUpperCase() : text), base = r.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
    return [base - m.actualBoundingBoxAscent, base + m.actualBoundingBoxDescent];
  };
  const say = (el, word, sides) => {
    for (const [side, px] of Object.entries(sides)) if (px < need - .25) out.push({ part: el.closest('[data-cell]').dataset.cell, control: (el.dataset.el ?? el.localName) + (el.className ? `.${el.className.trim().split(/\s+/).join('.')}` : ''), word, side, px: Math.round(px * 10) / 10 });
  };
  for (const el of root.querySelectorAll('button, summary, a[href], select, textarea, input:not([type="range"], [type="checkbox"], [type="radio"])')) {
    if (!seen(el)) continue;
    const b = el.getBoundingClientRect(), s = getComputedStyle(el);
    if (el.matches('input, textarea')) {
      const pad = side => parseFloat(s[`padding${side}`]) + parseFloat(s[`border${side}Width`]), text = el.value || el.placeholder;
      if (!text) continue;
      pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      pen.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
      const free = b.width - pad('Left') - pad('Right') - pen.measureText(text).width, at = { center: .5, right: 1, end: 1 }[s.textAlign] ?? 0;
      pen.letterSpacing = '0px';
      say(el, text, { left: pad('Left') + free * at, right: pad('Right') + free * (1 - at) });
      continue;
    }
    for (const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); walk.nextNode();) {
      const node = walk.currentNode, text = node.data.trim();
      if (!text || !seen(node.parentElement)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        if (r.width < 1) continue;
        const [top, foot] = ink(getComputedStyle(node.parentElement), text, r);
        say(el, text, { left: r.left - b.left, right: b.right - r.right, top: top - b.top, foot: b.bottom - foot });
      }
    }
  }
  return out;
}

if (!file || !looks.length) { console.error('usage: node design/words.mjs <page.html> <look>...'); process.exit(2); }
const found = new Map();
/** One look, in a browser of its own. */
async function words(browser, look) {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const measure = async width => {
    for (const f of await page.evaluate(near, EDGE)) {
      const key = [look, f.part, f.control, f.word, f.side].join('|'), old = found.get(key);
      if (!old) { found.set(key, { look, ...f, widths: [width] }); continue; }
      old.px = Math.min(old.px, f.px);
      if (!old.widths.includes(width)) old.widths.push(width);
    }
  };
  await openParts(page, file, { look, width: from });
  // a low window makes low tiles on a wide screen
  for (const width of WIDTHS) for (const height of width < 720 ? [844] : [700, 1000]) { await resize(page, { width, height }); await measure(width); }
  // each tab, item and switch when it is chosen, each summary when it is open, a button that is on
  await resize(page, { width: from, height: 844 });
  const turns = await page.evaluate(() => {
    const root = document.getElementById('grid').shadowRoot;
    window.turns = [...root.querySelectorAll('[data-cell] :is([data-el="tab"], [data-el="item"], [data-el="switch"], [data-el="summary"], [data-el="step"], [aria-pressed])')].filter(el => !el.disabled);
    return window.turns.length;
  });
  // two frames, or a quarter of a second: evaluate() has no time limit
  for (let i = 0; i < turns; i++) {
    await page.evaluate(async n => { window.turns[n].click(); document.getElementById('grid').shadowRoot.activeElement?.blur(); await new Promise(r => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 250); }); }, i);
    for (const width of [from, 360, 390, 1000]) { await resize(page, { width, height: 844 }); await measure(width); }
  }
  for (const part of ['sheet', 'toast']) {
    await openParts(page, file, { look, width: from });
    await openLayer(page, part);
    for (const width of SOME) { await resize(page, { width, height: 844 }); await measure(width); }
  }
}
// Chromium loses the answer to a change of size now and then, or never ends a load, on a full machine: 3 of 102 runs here, and jobs on GitHub that stood still until they were cut (Playwright waits for a
// change of size with no limit; parts.mjs gives it one). Then the look is measured again in a new browser. What it measures is the same each time, so a second run hides no fault
const LOST = /gave no answer|Timeout \d+ms exceeded|has been closed|Target crashed/;
await Promise.all(looks.map(async look => {
  for (let run = 1; ; run++) {
    const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined });
    let late;
    try { return await Promise.race([words(browser, look), new Promise((_, no) => { late = setTimeout(no, 300_000, new Error('the browser gave no answer in 5 minutes')); })]); } catch (e) {
      if (run === 3 || !LOST.test(e.message)) throw e;
      console.error(`words: ${look}, run ${run}: ${e.message.split('\n')[0]}. Again, in a new browser`);
    } finally { clearTimeout(late); await Promise.race([browser.close().catch(() => {}), new Promise(done => setTimeout(done, 5000))]); }
  }
}));
console.log(JSON.stringify([...found.values()]));
process.exit(0); // a browser that does not close holds nothing up
