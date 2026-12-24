// scifi: beams, a scale and the lock.
const INKS = ['beam', 'trace', 'glass', 'lit', 'words', 'signal', 'faint', 'breath', 'air'];
/** The canvas in the size of the view, empty, and the inks of the look. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 9 || H < 9 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineWidth: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, c];
}
/** A line of the bloom: voice k through the points. */
const way = (g, points, k, y) => { g.beginPath(); for (const [i, [x, values]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x, y(values[k])); };
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { h, head, y, lines, heights, stages, past, next, chosen } = view, diamond = (v, d) => { g.beginPath(); g.moveTo(head, v - d); g.lineTo(head + d, v); g.lineTo(head, v + d); g.lineTo(head - d, v); g.closePath(); };
    const lock = (x1, y1, x2, y2, arm) => { g.strokeStyle = c.signal; g.lineWidth = 2; g.beginPath(); for (const [x, v, a, b] of [[x1, y1, 1, 1], [x2, y1, -1, 1], [x2, y2, -1, -1], [x1, y2, 1, -1]]) { g.moveTo(x + a * arm, v); g.lineTo(x, v); g.lineTo(x, v + b * arm); } g.stroke(); };
    for (const s of stages) {
      const own = s.stage === chosen?.stage, wide = s.to - s.from - 6;
      g.fillStyle = own ? c.lit : c.glass; g.fillRect(s.from + 3, 8, wide, h - 16); g.fillStyle = c.breath; g.fillRect(s.from + 3, h - 38, wide, 30); g.fillStyle = own ? c.words : c.beam; g.fillRect(s.from + 3, h - 9.5, wide, own ? 3 : 1.5);
      if (own) lock(s.from + 3, 8, s.to - 3, h - 7, 12);
    }
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      way(g, next, k, y); g.strokeStyle = own ? c.words : c.faint; g.lineWidth = own ? 2 : 1; g.stroke();
      way(g, past, k, y); g.strokeStyle = c.lit; g.lineWidth = own ? 13 : 9; g.stroke(); g.strokeStyle = own ? c.words : c.beam; g.lineWidth = own ? 4 : 2.4; g.stroke();
    }
    g.fillStyle = c.words; g.fillRect(head - 0.75, 0, 1.5, h); for (let v = 8, n = 0; v < h - 8; v += 8, n++) g.fillRect(head - (n % 5 ? 4 : 8), v, n % 5 ? 8 : 16, 1);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), own = chosen?.line === k; diamond(v, 13); g.fillStyle = c.air; g.fill(); diamond(v, 9.5); g.fillStyle = own ? c.words : c.air; g.fill(); g.strokeStyle = c.words; g.lineWidth = 2; g.stroke(); if (own) lock(head - 17, v - 17, head + 17, v + 17, 8); }
  },
};
