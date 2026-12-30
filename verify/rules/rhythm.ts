// rhythm: no two text blocks touch. Inside each box named by `@rhythm` (the body when none is named), two lines of
// text of two different blocks, one above the other, are at least `rhythm` px apart, or a rule between them (a
// border-top or -bottom of an element not framed on its sides) has at least that much on either side.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page, o) => inPage(page, String.raw`
const out = [], min = arg.min; let n = 0;
const clear = c => { const m = (c || '').match(/rgba?\(([^)]+)\)/); if (!m) return true;
  const p = m[1].split(/[ ,\/]+/).filter(Boolean); return p.length > 3 && parseFloat(p[3]) === 0; };
const ruled = (cs, s) => parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' && !clear(cs['border' + s + 'Color']);
const framed = cs => ['Left', 'Right', 'Top', 'Bottom'].every(s => ruled(cs, s)) || !clear(cs.backgroundColor);
let boxes = [];
for (const s of (arg.boxes.length ? arg.boxes : ['body'])) { try { boxes.push(...document.querySelectorAll(s)); } catch (e) {} }
boxes = [...new Set(boxes)].filter(b => !boxes.some(o => o !== b && o.contains(b)) && !hiddenish(b));
for (const box of boxes) {
  const blocks = new Map();
  for (const t of textNodes(box)) {
    const el = t.parentElement;
    if (!el || el.closest('svg') || hiddenish(el) || ['SCRIPT', 'STYLE'].includes(el.tagName)) continue;
    let blk = el, frame = null;
    while (blk !== box && getComputedStyle(blk).display.startsWith('inline')) {
      if (getComputedStyle(blk).display === 'inline-block' && framed(getComputedStyle(blk))) frame = blk;
      blk = blk.parentElement;
    }
    if (blk !== box && getComputedStyle(blk).float !== 'none' && blk.nextElementSibling) blk = blk.nextElementSibling;
    let rects;
    if (frame) rects = [frame.getBoundingClientRect()];
    else if (blk !== box && el === blk && framed(getComputedStyle(blk)) && blk.getBoundingClientRect().width < box.getBoundingClientRect().width / 2)
      rects = [blk.getBoundingClientRect()];
    else rects = rangeRects(t, 0, t.nodeValue.length);
    rects = rects.filter(r => r.width > 0.5 && r.height > 0.5);
    if (!rects.length) continue;
    if (!blocks.has(blk)) blocks.set(blk, []);
    blocks.get(blk).push(...rects);
  }
  n += blocks.size;
  const rules = [];
  for (const e of [box, ...box.querySelectorAll('*')]) {
    if (e.closest('svg') || hiddenish(e)) continue;
    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    if ((ruled(cs, 'Left') && ruled(cs, 'Right')) || !r.width) continue;
    if (ruled(cs, 'Top')) rules.push({ t: r.top, b: r.top + parseFloat(cs.borderTopWidth), l: r.left, r: r.right });
    if (ruled(cs, 'Bottom')) rules.push({ t: r.bottom - parseFloat(cs.borderBottomWidth), b: r.bottom, l: r.left, r: r.right });
  }
  // A line is compared with its neighbours only. All lines stand sorted from top to bottom: a line below the line a starts
  // there at a's top and ends where the gap is min or more. What is found is then put in the order of the blocks.
  rules.sort((p, q) => p.t - q.t);
  const first = (of, key, least) => { let from = 0, to = of.length;
    while (from < to) { const m = (from + to) >> 1; if (of[m][key] < least) from = m + 1; else to = m; }
    return from; };
  const list = [...blocks.entries()], seen = new Set(), sorted = [];
  list.forEach(([, rb], j) => rb.forEach((q, k) => sorted.push({ j, k, top: q.top, left: q.left, right: q.right })));
  sorted.sort((p, q) => p.top - q.top);
  for (let i = 0; i < list.length; i++) {
    const [A, ra] = list[i], near = new Map();
    for (const a of ra) {
      const top = a.top, bottom = a.bottom, left = a.left, right = a.right;
      const found = [];
      for (let s = first(sorted, 'top', top - 0.5); s < sorted.length && sorted[s].top - bottom < min - 0.5; s++) {
        const b = sorted[s];
        if (b.j !== i && Math.min(right, b.right) - Math.max(left, b.left) > 1) found.push(b);
      }
      for (const b of found.sort((p, q) => p.j - q.j || p.k - q.k)) {
        if (!near.has(b.j)) near.set(b.j, []);
        near.get(b.j).push([a, list[b.j][1][b.k]]);
      }
    }
    for (const j of [...near.keys()].sort((p, q) => p - q)) {
      const B = list[j][0];
      if (A.contains(B) || B.contains(A)) continue;
      let worst = null;
      for (const [a, b] of near.get(j)) {
        const l = Math.max(a.left, b.left), r = Math.min(a.right, b.right);
        if (b.top < a.top + 0.5 && A.compareDocumentPosition(B) & Node.DOCUMENT_POSITION_PRECEDING) continue;
        const gap = b.top - a.bottom;
        const between = [];
        for (let s = first(rules, 't', a.bottom - 0.5); s < rules.length && rules[s].t <= b.top + 0.5; s++) {
          const x = rules[s];
          if (x.r - Math.max(x.l, l) > 1 && Math.min(x.r, r) - x.l > 1 && x.b <= b.top + 0.5) between.push(x);
        }
        let at = a.bottom, least = Infinity;
        for (const x of between) { least = Math.min(least, x.t - at); at = Math.max(at, x.b); }
        least = Math.min(least, b.top - at);
        if (between.length && least >= min - 0.5) continue;
        const v = between.length ? least : gap;
        if (!worst || v < worst.v) worst = { v, why: between.length ? 'a rule ' + Math.max(0, least).toFixed(1) + ' px from a line of text' : gap.toFixed(1) + ' px apart' };
      }
      const key = sel(A) + ' / ' + sel(B);
      if (worst && !seen.has(key)) { seen.add(key);
        out.push(sel(A) + ' "' + cut(A.textContent, 24) + '" and ' + sel(B) + ' "' + cut(B.textContent, 24) + '": ' + worst.why + ', under ' + min + ' px'); }
    }
  }
}
return { findings: out, examined: n };`, { boxes: o.rhythm, min: o.t.rhythm });
