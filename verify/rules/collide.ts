// collide: the lines of a headline that wraps (h1 to h4, .display, .headline) keep clear of each other: no glyph's
// ink box (the face's own ascent and descent, from canvas measureText) overlaps a glyph of the next line.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = (page) => inPage(page, String.raw`
const out = [], cv = document.createElement('canvas').getContext('2d'); let n = 0;
for (const h of document.body.querySelectorAll('h1, h2, h3, h4, .display, .headline')) {
  if (h.closest('svg') || hiddenish(h) || !h.textContent.trim()) continue;
  n++;
  const glyphs = [];
  for (const t of textNodes(h)) {
    const cs = getComputedStyle(t.parentElement);
    cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const up = cs.textTransform === 'uppercase', low = cs.textTransform === 'lowercase', fm = cv.measureText('H');
    for (const m of t.nodeValue.matchAll(/\S/gu)) {
      const r = rangeRects(t, m.index, m.index + m[0].length)[0]; if (!r) continue;
      const ch = up ? m[0].toUpperCase() : low ? m[0].toLowerCase() : m[0], g = cv.measureText(ch);
      const sx = g.width ? (r.width - parseFloat(cs.letterSpacing || 0) || r.width) / g.width : 1;
      const base = r.top + fm.fontBoundingBoxAscent * (r.height / (fm.fontBoundingBoxAscent + fm.fontBoundingBoxDescent));
      glyphs.push({ ch, mid: (r.top + r.bottom) / 2, l: r.left - g.actualBoundingBoxLeft * sx, rt: r.left + g.actualBoundingBoxRight * sx,
        t: base - g.actualBoundingBoxAscent, b: base + g.actualBoundingBoxDescent });
    }
  }
  const lines = [];
  for (const g of glyphs) { const L = lines.find(x => Math.abs(x.mid - g.mid) < 2); if (L) L.g.push(g); else lines.push({ mid: g.mid, g: [g] }); }
  lines.sort((a, b) => a.mid - b.mid);
  const hit = lines.slice(0, -1).flatMap((L, i) => L.g.flatMap(a => lines[i + 1].g.filter(b => a.l < b.rt && b.l < a.rt && a.b > b.t).map(b => [a, b])))[0];
  if (hit) out.push(sel(h) + ': "' + hit[1].ch + '" of one line meets "' + hit[0].ch + '" of the line above by ' + (hit[0].b - hit[1].t).toFixed(1) + ' px');
}
return { findings: out, examined: n };`);
