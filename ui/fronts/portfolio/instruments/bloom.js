// portfolio: ridges, a rule and plates.
const INKS = ['ink', 'orange', 'ground', 'on-orange'];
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
    const { w, h, head, y, lines, heights, stages, past, next, chosen } = view;
    for (const s of stages) {
      if (s.stage === chosen?.stage) {
        g.save(); g.beginPath(); g.rect(s.from, 0, s.to - s.from, h); g.clip(); g.strokeStyle = c.orange; g.lineWidth = 2; g.beginPath(); for (let v = -(s.to - s.from); v < h; v += 17) { g.moveTo(s.from, v + (s.to - s.from)); g.lineTo(s.to, v); } g.stroke(); g.restore();
        g.fillStyle = c.orange; g.fillRect(s.from, 0, 6, h); g.fillRect(s.to - 6, 0, 6, h); g.fillRect(s.from, h - 14, s.to - s.from, 11);
      }
      g.fillStyle = c.ink; g.fillRect(s.from - 0.75, 0, 1.5, 12); g.fillRect(s.from - 0.75, h - 26, 1.5, 26); for (let q = 1; q < 5; q++) g.fillRect(s.from + (s.to - s.from) * q / 5 - 0.75, h - 9, 1.5, 9);
    }
    g.fillStyle = c.ink; g.fillRect(0, h - 3, w, 3);
    g.strokeStyle = c.ink;
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      // the lines of height under a ridge: they come nearer to a plain line with the depth
      g.lineWidth = 1; for (const [points, alpha] of [[past, 0.5], [next, 0.2]]) for (const by of [7, 13]) { g.globalAlpha = alpha; way(g, points, k, v => y(v) + by); g.stroke(); }
      g.globalAlpha = 1; way(g, next, k, y); g.lineWidth = own ? 4 : 1.8; g.stroke();
      way(g, past, k, y); g.lineWidth = own ? 11 : 4.5; g.stroke();
      if (own) { g.strokeStyle = c.orange; g.lineWidth = 5; g.stroke(); g.strokeStyle = c.ink; }
    }
    g.fillStyle = c.ground; g.fillRect(head - 3.5, 0, 7, h); g.fillStyle = c.ink; g.fillRect(head - 2, 0, 4, h);
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), s = chosen?.line === k ? 14 : 10;
      g.fillStyle = c.ground; g.fillRect(head - s - 2, v - s - 2, 2 * s + 4, 2 * s + 4); g.fillStyle = c.ink; g.fillRect(head - s, v - s, 2 * s, 2 * s); g.fillStyle = c.orange; g.fillRect(head - s + 2, v - s + 2, 2 * s - 4, 2 * s - 4);
      g.fillStyle = c['on-orange']; g.fillRect(head - s * 0.5, v - 1.25, s, 2.5); g.fillRect(head - 1.25, v - s * 0.5, 2.5, s);
    }
  },
};
