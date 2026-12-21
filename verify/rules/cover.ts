// cover: no cover tag (a .mock-tag, say) lies over an image: their boxes share no area at all.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page, o) => inPage(page, String.raw`
const out = []; let n = 0;
const tags = [...document.querySelectorAll(arg.tag)].filter(t => !hiddenish(t));
for (const i of document.images) {
  if (hiddenish(i)) continue;
  const a = i.getBoundingClientRect();
  if (!a.width || !a.height) continue;
  n++;
  for (const t of tags) for (const b of t.getClientRects()) {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 0 && h > 0) out.push(sel(t) + ' "' + cut(t.textContent, 20) + '" covers ' + w.toFixed(0) + ' x ' + h.toFixed(0) + ' px of the image ' + i.getAttribute('src'));
  }
}
return { findings: out, examined: n };`, { tag: o.coverTag });
