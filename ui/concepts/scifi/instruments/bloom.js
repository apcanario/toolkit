// scifi: voices that go through the scale of now.
const TAU = Math.PI * 2, INKS = ['rest', 'soft', 'faint', 'val', 'hi', 'live', 'ember', 'air', 'veil', 'halo'];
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
    const { h, head, y, lines, heights, stages, past, next, chosen } = view;
    for (const s of stages) {
      const own = s.stage === chosen?.stage, x = s.from + 3, wide = s.to - s.from - 6;
      if (own) { g.fillStyle = c.ember; g.fillRect(x, 8, wide, h - 34); g.fillStyle = c.live; g.fillRect(x, 8, 2.5, h - 34); g.fillRect(x + wide - 2.5, 8, 2.5, h - 34); }
      g.fillStyle = own ? c.live : c.soft; g.fillRect(x, 8, wide, own ? 9 : 1); g.fillRect(x, h - 9, wide, 1); g.fillRect(x, h - 26, wide, 1);
      if (own) for (let v = x; v + 3.5 <= x + wide + 0.5; v += 5.5) g.fillRect(v, h - 23.5, 3.8, 13);
    }
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      way(g, next, k, y); g.strokeStyle = own ? c.live : c.rest; g.lineWidth = own ? 2 : 1.2; g.setLineDash([2, 4]); g.stroke(); g.setLineDash([]);
      way(g, past, k, y); if (own) { g.strokeStyle = c.halo; for (const [w, a] of [[20, 0.14], [14, 0.22], [9, 0.34]]) { g.lineWidth = w; g.globalAlpha = a; g.stroke(); } g.globalAlpha = 1; } g.strokeStyle = own ? c.live : c.val; g.lineWidth = own ? 5 : 2.8; g.stroke();
    }
    g.fillStyle = c.hi; g.fillRect(head - 0.75, 0, 1.5, h - 28); for (let v = 8, n = 0; v < h - 30; v += 8, n++) g.fillRect(head - (n % 5 ? 4 : 8), v, n % 5 ? 8 : 16, n % 5 ? 1 : 1.5);
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k;
      g.fillStyle = c.air; g.beginPath(); g.arc(head, v, 13, 0, TAU); g.fill(); g.fillStyle = c.hi; g.beginPath(); g.arc(head, v, 3.2, 0, TAU); g.fill();
      if (own) { g.strokeStyle = c.live; g.lineWidth = 4; g.beginPath(); g.arc(head, v, 10, 0, TAU); g.stroke(); } else { g.strokeStyle = c.hi; g.lineWidth = 2; for (const from of [0.35, 0.35 + Math.PI]) { g.beginPath(); g.arc(head, v, 9, from, from + 2.45); g.stroke(); } }
    }
  },
};
