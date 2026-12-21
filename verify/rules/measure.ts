// measure: no line of a paragraph of reading text (p, li, dd, blockquote, figcaption, td, summary; proportional, not
// uppercase) holds more than `measure` characters, counted word by word from where each word is drawn. A web font of
// the site that did not load fails: a fallback face differs from host to host.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page, o) => inPage(page, String.raw`
const out = [...new Set([...document.fonts].filter(f => f.status === 'error').map(f => f.family.replace(/["']/g, '')))]
  .filter(() => !arg.blockedFont).map(f => 'the web font ' + f + ' did not load: lines would be counted in a fallback face');
let n = 0;
for (const el of document.body.querySelectorAll('p, li, dd, blockquote, figcaption, td, summary')) {
  if (el.closest('svg') || hiddenish(el) || !el.textContent.trim()) continue;
  const cs = getComputedStyle(el);
  if (/mono/i.test(cs.fontFamily.split(',')[0]) || cs.textTransform === 'uppercase') continue;
  n++;
  if (el.getBoundingClientRect().width < arg.max * parseFloat(cs.fontSize) * 0.3) continue;
  const lines = [];
  const add = (r, c) => { const mid = (r.top + r.bottom) / 2, l = lines.find(l => mid >= l.top && mid <= l.bottom);
    if (l) { l.c += c; l.top = Math.min(l.top, r.top); l.bottom = Math.max(l.bottom, r.bottom); } else lines.push({ top: r.top, bottom: r.bottom, c }); };
  for (const t of textNodes(el)) {
    let blk = t.parentElement;
    while (blk !== el && getComputedStyle(blk).display.startsWith('inline')) blk = blk.parentElement;
    if (blk !== el) continue;
    const re = /\S+\s*/g; let m;
    while ((m = re.exec(t.nodeValue))) {
      const word = m[0].trimEnd().length, chars = word + (word < m[0].length ? 1 : 0);
      const rs = rangeRects(t, m.index, m.index + word), total = rs.reduce((s, r) => s + r.width, 0);
      for (const r of rs) add(r, chars * r.width / total);
    }
  }
  const most = Math.round(Math.max(0, ...lines.map(l => l.c - 1)));
  if (most > arg.max) out.push(sel(el) + ': a line of ' + most + ' characters ("' + cut(el.textContent, 40) + '"), more than ' + arg.max);
}
return { findings: out, examined: n };`, { max: o.t.measure, blockedFont: o.events.blocked.some(b => b.startsWith('font')) });
