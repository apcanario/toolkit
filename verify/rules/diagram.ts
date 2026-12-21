// diagram: every diagram's drawing sits inside its frame, and the frame inside the screen; a drawing wider than the
// frame is fine only when the frame scrolls sideways. A chain is at most chainMax units tall, and every label of a
// chain or timeline is drawn at the small threshold or more (its size times the drawing's scale).
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page, o) => inPage(page, String.raw`
const out = [], d = arg.d, figs = [...document.querySelectorAll(d.figure)];
for (const f of figs) {
  if (hiddenish(f)) continue;
  const fr = f.querySelector(d.frame);
  if (!fr) { out.push(sel(f) + ' has no ' + d.frame); continue; }
  const b = fr.getBoundingClientRect(), cs = getComputedStyle(fr);
  if (b.right > vw + 1 || b.left < -1) out.push(sel(f) + ': its frame runs past the screen (' + Math.round(b.left) + ' to ' + Math.round(b.right) + ' px of ' + vw + ')');
  const L = b.left + fr.clientLeft, R = L + fr.clientWidth, T = b.top + fr.clientTop, B = T + fr.clientHeight;
  for (const s of fr.querySelectorAll('svg')) {
    if (s.ownerSVGElement || hiddenish(s)) continue;
    const r = s.getBoundingClientRect(); if (!r.width) continue;
    if (!scrolls(cs) && (r.left < L - 1 || r.right > R + 1))
      out.push(sel(f) + ': the drawing is ' + Math.round(r.width) + ' px wide in a ' + fr.clientWidth + ' px frame that does not scroll');
    if (!['auto', 'scroll'].includes(cs.overflowY) && (r.top < T - 1 || r.bottom > B + 1))
      out.push(sel(f) + ': the drawing runs out of the bottom or top of its frame');
    if (arg.chainMax != null && s.matches(d.chain) && s.viewBox.baseVal && s.viewBox.baseVal.height > arg.chainMax + 0.05)
      out.push(sel(f) + ': the chain is ' + s.viewBox.baseVal.height + ' units tall, over ' + arg.chainMax);
    if (s.matches(d.labelled)) for (const t of s.querySelectorAll('text')) {
      const m = t.getScreenCTM(), px = parseFloat(getComputedStyle(t).fontSize) * (m ? Math.hypot(m.a, m.b) : 1);
      if (px < arg.minPx - 0.05) out.push(sel(f) + ': the label "' + cut(t.textContent, 30) + '" is ' + px.toFixed(1) + ' px, under ' + arg.minPx);
    }
  }
}
return { findings: out, examined: figs.length };`,
{ d: o.diagram, minPx: o.t.small, chainMax: Number.isFinite(o.t.chainMax) ? o.t.chainMax : null });
