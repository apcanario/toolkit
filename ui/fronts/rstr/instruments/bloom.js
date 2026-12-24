// rstr: bands, dots and one bar.
const TAU = Math.PI * 2, INKS = ['disk', 'second', 'type', 'sheet'];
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
    const { h, head, y, lines, heights, stages, past, next, chosen } = view, disc = (x, v, r) => { g.moveTo(x + r, v); g.arc(x, v, r, 0, TAU); };
    for (const s of stages) {
      // a screen that goes with its part: small dots, on their own grid
      if (s.stage === chosen?.stage) { g.fillStyle = c.second; g.beginPath(); const n = Math.max(1, Math.floor((s.to - s.from) / 13)), gap = (s.to - s.from) / n; for (let i = 0; i < n; i++) for (let v = 14; v < h - 8; v += 13) disc(s.from + gap * (i + 0.5), v, 1.9); g.fill(); g.fillRect(s.from - 1, 0, 2, h); g.fillRect(s.to - 1, 0, 2, h); }
      g.fillStyle = c.type; g.fillRect(s.from - 0.75, h - 24, 1.5, 19); g.fillRect(s.from - 0.75, 5, 1.5, 8);
    }
    const inkOf = k => k % 2 ? c.type : c.disk;
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      way(g, past, k, y); g.strokeStyle = c.sheet; g.lineWidth = own ? 21 : 14; g.stroke();
      if (own) { way(g, past, k, v => y(v) + 4); g.strokeStyle = c.second; g.lineWidth = 13; g.stroke(); }
      way(g, past, k, y); g.strokeStyle = inkOf(k); g.lineWidth = 10; g.stroke();
      g.fillStyle = own ? c.second : inkOf(k); g.beginPath(); for (let i = 3; i < next.length; i += 3) disc(next[i][0], y(next[i][1][k]), own ? 3.6 : 2.3); g.fill();
    }
    g.fillStyle = c.second; g.fillRect(head - 2.5, 0, 5, h);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]); g.fillStyle = c.sheet; g.beginPath(); disc(head, v, 13); g.fill(); g.fillStyle = c.second; g.beginPath(); disc(head, v, 11); g.fill(); if (chosen?.line === k) { g.fillStyle = c.type; g.beginPath(); disc(head, v, 5.5); g.fill(); } }
  },
};
