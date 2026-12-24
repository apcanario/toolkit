// rstr: bands, patterns and one bar.
const SEED = 5, INKS = ['disk', 'second', 'type', 'sheet'];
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
/** Chance from a seed, as the app has it: the same seed gives the same poster. data-seed on the part gives another one. */
function deal(part, list) {
  let a = +(part.dataset.seed ?? SEED) >>> 0;
  const next = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(next() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { h, head, y, lines, heights, stages, past, next, chosen } = view,
      patterns = deal(part, [[1.8, []], [6, [], 3], [3, [13, 6]], [8, [2, 5]], [4.4, [0, 9], 0, 'round']]);
    for (const s of stages) {
      if (s.stage === chosen?.stage) { g.fillStyle = c.second; g.globalAlpha = 0.14; g.fillRect(s.from, 0, s.to - s.from, h); g.globalAlpha = 1; g.fillRect(s.from - 1, 0, 2, h); g.fillRect(s.to - 1, 0, 2, h); }
      g.fillStyle = c.type; g.fillRect(s.from - 0.75, h - 24, 1.5, 19); g.fillRect(s.from - 0.75, 5, 1.5, 8);
    }
    const inkOf = k => k % 2 ? c.type : c.disk;
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      way(g, past, k, y); g.strokeStyle = c.sheet; g.lineWidth = own ? 21 : 14; g.stroke();
      if (own) { way(g, past, k, v => y(v) + 4); g.strokeStyle = c.second; g.lineWidth = 13; g.stroke(); }
      way(g, past, k, y); g.strokeStyle = inkOf(k); g.lineWidth = 10; g.stroke();
      const [wide, cut, open, cap] = patterns[k % 5];
      way(g, next, k, y); g.strokeStyle = c.sheet; g.lineWidth = wide + 4; g.stroke();
      g.strokeStyle = own ? c.second : inkOf(k); g.lineWidth = wide + (own ? 1.5 : 0); g.lineCap = cap ?? 'butt'; g.setLineDash(cut); g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
      if (open) { g.strokeStyle = c.sheet; g.lineWidth = open; g.stroke(); }
    }
    g.fillStyle = c.second; g.fillRect(head - 2.5, 0, 5, h);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), own = chosen?.line === k, [a, b] = own ? [12, 9] : [8, 5]; g.fillStyle = c.sheet; g.fillRect(head - a - 2, v - b - 2, 2 * a + 4, 2 * b + 4); g.fillStyle = c.type; g.fillRect(head - a, v - b, 2 * a, 2 * b); if (own) { g.fillStyle = c.second; g.fillRect(head - a + 5, v - b + 5, 2 * a - 10, 2 * b - 10); } }
  },
};
