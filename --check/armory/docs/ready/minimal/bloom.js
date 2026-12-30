// minimal: bars, lines and one place.
const TAU = Math.PI * 2, INKS = ['ink', 'paper', 'thin', 'hand'];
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
    for (const s of stages) { g.fillStyle = c.thin; g.fillRect(Math.round(s.from), h - 18, 1, 18); if (s.stage === chosen?.stage) { g.fillStyle = c.ink; g.fillRect(s.from, h - 6, s.to - s.from, 6); g.fillRect(s.from, 0, 1.5, h); g.fillRect(s.to - 1.5, 0, 1.5, h); } }
    g.strokeStyle = c.ink;
    for (let k = 0; k < lines; k++) { const own = chosen?.line === k; way(g, next, k, y); g.lineWidth = own ? 3 : 1; g.stroke(); way(g, past, k, y); g.lineWidth = [12, 8, 5, 3][k % 4]; g.stroke(); }
    g.fillStyle = c.thin; g.fillRect(Math.round(head), 0, 1, h);
    for (let k = 0; k < lines; k++) { const own = chosen?.line === k; g.fillStyle = own ? c.hand : c.ink; g.beginPath(); g.arc(head, y(heights[k]), own ? 13 : 8, 0, TAU); g.fill(); }
  },
};
