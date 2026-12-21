// words: a headline (h1 to h4) breaks between words, never inside one.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page) => inPage(page, String.raw`
const out = []; let n = 0;
for (const h of document.body.querySelectorAll('h1, h2, h3, h4')) {
  if (h.closest('svg') || hiddenish(h) || !h.textContent.trim()) continue;
  n++;
  for (const t of textNodes(h)) {
    const re = /[^\s\-\u2010-\u2014\/]+/g; let m;
    while ((m = re.exec(t.nodeValue))) {
      const tops = new Set(rangeRects(t, m.index, m.index + m[0].length).filter(r => r.width > 0.5).map(r => Math.round((r.top + r.bottom) / 8)));
      if (tops.size > 1) { out.push(sel(h) + ': the word "' + m[0] + '" breaks across two lines'); break; }
    }
  }
}
return { findings: out, examined: n };`);
