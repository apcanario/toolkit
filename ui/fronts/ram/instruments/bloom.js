// ram: bands with a hue, thin rules, and boxes on the rule of now.
const HUES = ['sports', 'coaching', 'work', 'personal', 'family'], INKS = [...HUES, 'line', 'ground'];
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
    for (const s of stages) if (s.stage === chosen?.stage) { g.fillStyle = c.line; g.globalAlpha = 0.14; g.fillRect(s.from, 0, s.to - s.from, h); g.globalAlpha = 1; g.fillRect(s.to - 1, 0, 2, h); }
    g.fillStyle = c.line; for (const s of stages) g.fillRect(Math.round(s.from) - (s.stage === chosen?.stage ? 1 : 0.5), 0, s.stage === chosen?.stage ? 2 : 1, h);
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k, wide = own ? 14 : 9;
      way(g, next, k, y); g.strokeStyle = c.line; g.lineWidth = own ? 4 : 2; g.stroke();
      way(g, past, k, y); g.strokeStyle = c.ground; g.lineWidth = wide + 3; g.stroke();
      g.strokeStyle = c.line; g.lineWidth = wide; g.stroke();
      g.strokeStyle = c[HUES[k % 5]]; g.lineWidth = wide - 4; g.stroke();
    }
    g.fillStyle = c.ground; g.fillRect(head - 5, 0, 10, h); g.fillStyle = c.line; g.fillRect(head - 3.5, 0, 7, h);
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k, s = own ? 11 : 7;
      g.fillStyle = c.ground; g.fillRect(head - s - 1.5, v - s - 1.5, 2 * s + 3, 2 * s + 3); g.fillStyle = c.line; g.fillRect(head - s, v - s, 2 * s, 2 * s); g.fillStyle = own ? c.line : c[HUES[k % 5]]; g.fillRect(head - s + 2, v - s + 2, 2 * s - 4, 2 * s - 4);
      if (own) { g.strokeStyle = c.ground; g.lineWidth = 4; g.beginPath(); g.moveTo(head - 7, v); g.lineTo(head - 2, v + 5); g.lineTo(head + 8, v - 6); g.stroke(); }
    }
  },
};
