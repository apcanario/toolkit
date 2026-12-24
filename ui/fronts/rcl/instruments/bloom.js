// rcl: threads, and points on the one that is picked. A point has its place in time, so it goes with its thread.
const TAU = Math.PI * 2, INKS = ['fg', 'bg', 'red', 'line', 'soft', 'back'];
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
    const { w, h, head, y, lines, heights, stages, past, next, chosen } = view, point = (x, v, r) => { g.moveTo(x + r, v); g.arc(x, v, r, 0, TAU); }, all = [...past, ...next.slice(1)];
    for (const s of stages) {
      const own = s.stage === chosen?.stage;
      if (own) { g.fillStyle = c.soft; g.fillRect(s.from, 0, s.to - s.from, h); }
      g.fillStyle = own ? c.fg : c.line; g.fillRect(s.from - 0.5, 0, 1, h); if (own) g.fillRect(s.to - 0.5, 0, 1, h);
      g.fillStyle = own ? c.red : c.fg; g.beginPath(); point((s.from + s.to) / 2, h - 16, own ? 5 : 1.8); g.fill();
    }
    /** The value of a line at x, between two of its points. */
    const height = (k, x) => { let i = 0; while (i < all.length - 2 && all[i + 1][0] < x) i++; const [[a, v], [b, u]] = [all[i], all[i + 1]], f = Math.min(1, Math.max(0, (x - a) / (b - a || 1))); return y(v[k] + (u[k] - v[k]) * f); }, step = stages.length ? (stages[0].to - stages[0].from) / 5 : 11;
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k, ink = own ? c.red : c.fg;
      g.strokeStyle = ink; g.lineWidth = 2; way(g, past, k, y); g.stroke(); g.lineWidth = 1; g.strokeStyle = own ? c.red : c.back; way(g, next, k, y); g.stroke();
      if (!own) continue;
      g.fillStyle = ink; g.beginPath(); for (let x = stages[0].from; x < w + 6; x += step) if (Math.abs(x - head) > 17) point(x, height(k, x), x < head ? 4.6 * (0.62 + 0.38 * Math.max(0, x / head)) : 2.2); g.fill();
    }
    g.fillStyle = c.fg; g.fillRect(head - 0.5, 0, 1, h);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), own = chosen?.line === k; g.fillStyle = c.bg; g.beginPath(); point(head, v, own ? 13 : 9); g.fill(); g.fillStyle = own ? c.red : c.fg; g.beginPath(); point(head, v, own ? 10 : 6.5); g.fill(); }
  },
};
