// rstr: printed up to now, an outline after it.
/** The canvas in the size of the view, empty; the colours of the machine; and the poster of the part: for each of its three strips [paper, ink, second, third]. The seed of the page deals them (../front.js). Nothing while the tile is out of the page. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k), style = getComputedStyle(part), c = Object.fromEntries(['main', 'on-main', 'plate', 'inner', 'edge', 'hair'].map(n => [n, style.getPropertyValue(`--${n}`).trim()])), dealt = part.querySelector('[data-print]'), strips = [...dealt.children].map(s => [s.getAttribute('color'), ...[...s.children].map(p => p.getAttribute('fill'))]);
  if (W < 9 || H < 9 || !c.main) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineWidth: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, c, strips, dealt.dataset.drawn];
}
/** Chance for the patterns, from the seed that is nearest: on the part, or that of the poster. */
function deal(part, list) {
  let a = parseInt(String(part.dataset.seed ?? '').replace('-', ''), 16) || +part.querySelector('[data-print]').dataset.drawn.split('|')[0];
  const next = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(next() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}
/** Draws three times, each time only inside one of the three strips of a box. A line of the machine stays free between two. */
function cut(g, x, y, w, h, paint) {
  for (let i = 0; i < 3; i++) { g.save(); g.beginPath(); g.rect(x, y + (h + 2) * i / 3, w, (h + 2) / 3 - 2); g.clip(); paint(i); g.restore(); }
}
/** A line of the bloom: voice k through the points. */
const way = (g, points, k, y) => { g.beginPath(); for (const [i, [x, values]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x, y(values[k])); };
export const look = {
  frame(part, view) {
    const [g, c, strips] = pen(part, view);
    if (!g) return;
    const { w, h, head, y, lines, heights, stages, past, next, chosen } = view, thick = Math.max(4, Math.min(11, h / 5 / Math.max(1, lines))), patterns = deal(part, [[], [14, 5], [3, 3], [26, 4], [8, 3, 2, 3]]);
    const stroke = (points, k, colour, wide, on = g) => { way(on, points, k, y); on.strokeStyle = colour; on.lineWidth = wide; on.stroke(); };
    cut(g, 0, 0, head, h, i => {
      const [paper, ink] = strips[i], open = chosen && chosen.line >= 0;
      g.fillStyle = paper; g.fillRect(0, 0, head, h);
      // one ink in a strip: a voice is known by its pattern, and that goes on through the cuts. With one picked the others get thin
      for (let k = 0; k < lines; k++) { const own = chosen?.line === k; if (own) { stroke(past, k, ink, thick + 13); stroke(past, k, paper, thick + 8); } g.setLineDash(own ? [] : patterns[k % 5]); stroke(past, k, ink, own ? thick + 2 : open ? thick * .5 : thick + 1); g.setLineDash([]); }
    });
    for (let k = 0; k < lines; k++) { const own = chosen?.line === k; if (own) stroke(next, k, c.main, thick + 5); else { stroke(next, k, c.main, thick + 3); stroke(next, k, c.inner, thick); } }
    for (const s of stages) {
      const picked = s.stage === chosen?.stage;
      // the perforation, on ink and on the blank sheet. Not where the frame of the picked stage stands
      if (!picked && s.stage !== chosen?.stage + 1) for (const [colour, wide] of [[c.plate, 4], [c.main, 1.5]]) { g.strokeStyle = colour; g.lineWidth = wide; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(s.from, 0); g.lineTo(s.from, h); g.stroke(); g.setLineDash([]); }
    }
    for (const s of stages) if (s.stage === chosen?.stage) for (const [colour, wide] of [[c.plate, 9], [c.main, 5]]) { g.strokeStyle = colour; g.lineWidth = wide; g.strokeRect(s.from, 4, s.to - s.from, h - 8); }
    g.fillStyle = c.plate; g.fillRect(head - 5, 0, 10, h); g.fillStyle = c.main; g.fillRect(head - 3, 0, 6, h);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), [a, b] = chosen?.line === k ? [13, 10] : [9, 6]; g.fillStyle = c.plate; g.fillRect(head - a - 2, v - b - 2, 2 * a + 4, 2 * b + 4); g.fillStyle = c.main; g.fillRect(head - a, v - b, 2 * a, 2 * b); }
  },
};
