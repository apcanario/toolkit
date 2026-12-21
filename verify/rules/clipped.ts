// clipped: no text runs out of an ancestor that clips it (overflow hidden or clip, an ellipsis, a line clamp), and
// no SVG <text> runs out of its <svg>. A line clamp on an element named by `@clamp` is cut by design.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page, o) => inPage(page, String.raw`
const out = [];
for (const n of textNodes(document.body)) {
  const el = n.parentElement;
  if (!el || el.closest('svg') || hiddenish(el)) continue;
  const rects = rangeRects(n, 0, n.nodeValue.length).filter(r => r.height > 0);
  if (!rects.length) continue;
  for (let a = el; a && a !== de; a = a.parentElement) {
    const cs = getComputedStyle(a), clamp = parseInt(cs.webkitLineClamp) > 0;
    const hx = ['hidden', 'clip'].includes(cs.overflowX), hy = ['hidden', 'clip'].includes(cs.overflowY);
    if (clamp && matches(a, arg.clamp)) continue;
    if (cs.textOverflow === 'ellipsis' && hx && a.scrollWidth > a.clientWidth + 1) {
      out.push(sel(a) + ': "' + cut(a.textContent, 40) + '" is cut with an ellipsis'); break; }
    if (clamp && a.scrollHeight > a.clientHeight + 1) { out.push(sel(a) + ': "' + cut(a.textContent, 40) + '" is cut by a line clamp'); break; }
    if (!hx && !hy) continue;
    const b = a.getBoundingClientRect();
    const L = b.left + a.clientLeft, T = b.top + a.clientTop, R = L + a.clientWidth, B = T + a.clientHeight;
    if (rects.some(r => (hx && (r.left < L - 1 || r.right > R + 1)) || (hy && (r.top < T - 1 || r.bottom > B + 1)))) {
      out.push(sel(el) + ': "' + cut(n.nodeValue, 40) + '" runs out of ' + sel(a) + ', which clips it'); break; }
  }
}
for (const t of document.querySelectorAll('svg text')) {
  const s = t.ownerSVGElement; if (!s || hiddenish(s) || getComputedStyle(s).overflow === 'visible') continue;
  const sv = s.getBoundingClientRect(), r = t.getBoundingClientRect();
  if (r.width && sv.width && (r.left < sv.left - 1 || r.right > sv.right + 1 || r.top < sv.top - 1 || r.bottom > sv.bottom + 1))
    out.push(sel(s) + ': the label "' + cut(t.textContent, 40) + '" runs out of its drawing');
}
return { findings: out, examined: textNodes(document.body).length + document.querySelectorAll('svg text').length };`,
{ clamp: o.clamp });
