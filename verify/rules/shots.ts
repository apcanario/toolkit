// shots: every image is drawn at least at the smallest of its own width, its column's content width and the
// threshold for its shape (portrait or landscape).
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page, o) => inPage(page, String.raw`
const out = []; let n = 0;
for (const i of document.images) {
  if (hiddenish(i) || !i.naturalWidth) continue;
  n++;
  const col = i.closest('section, article, main') || document.body, cc = getComputedStyle(col);
  const colW = col.clientWidth - parseFloat(cc.paddingLeft) - parseFloat(cc.paddingRight);
  const shape = i.naturalWidth > i.naturalHeight ? 'landscape' : 'portrait';
  const need = Math.min(i.naturalWidth, colW, arg[shape]), w = i.getBoundingClientRect().width;
  if (w < need - 1) out.push(i.getAttribute('src') + ': a ' + shape + ' image ' + i.naturalWidth + ' px wide drawn at ' +
    Math.round(w) + ' px; at least ' + Math.round(need) + ' px reads');
}
return { findings: out, examined: n };`, { portrait: o.t.shotPortrait, landscape: o.t.shotLandscape });
