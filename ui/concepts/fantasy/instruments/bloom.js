// fantasy: one cut for each voice, open as far as the playhead.
const TAU = Math.PI * 2, INKS = ['line', 'shine', 'shade', 'slot', 'lit', 'lit-high', 'lit-low', 'brass', 'raised', 'text'];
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
/** A plug of the paper with a thin ring of old brass, between two dark lines. */
function plug(g, c, x, y, r) { const disc = (ink, r, dx = 0, dy = 0) => { g.fillStyle = ink; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }; disc(c.shade, r + 0.5, 1, 1.5); disc(c.slot, r); disc(c.brass, r - 1); disc(c.slot, r - 4); disc(c.raised, r - 5); }
/** A line of the bloom: voice k through the points. */
const way = (g, points, k, y) => { g.beginPath(); for (const [i, [x, values]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x, y(values[k])); g.stroke(); };
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { h, head, y, lines, heights, stages, past, next, chosen } = view, light = g.createLinearGradient(0, 0, head, 0);
    [c['lit-low'], c.lit, c['lit-high']].forEach((ink, i) => light.addColorStop([0, 0.45, 1][i], ink));
    for (const s of stages) {
      g.fillStyle = c.line; g.fillRect(Math.round(s.from) - 0.5, 9, 1, h - 18); g.fillStyle = c.shine; g.fillRect(Math.round(s.from) + 0.5, 9, 1, h - 18);
      if (s.stage !== chosen?.stage) continue;
      const x = Math.round(s.from), wide = Math.round(s.to) - x;
      g.fillStyle = c.raised; g.fillRect(x, 9, wide, h - 18); g.strokeStyle = c.line; g.lineWidth = 1.5; g.strokeRect(x, 9, wide, h - 18);
      g.fillStyle = c.slot; g.fillRect(x + 8.5, h - 21.5, wide - 17, 8); g.fillStyle = c.lit; g.fillRect(x + 10, h - 20, wide - 20, 5);
    }
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      g.strokeStyle = own ? c.text : c.line; g.lineWidth = own ? 3 : 1.5; way(g, next, k, y);
      g.strokeStyle = c.slot; g.lineWidth = own ? 11 : 7; way(g, past, k, y); g.strokeStyle = light; g.lineWidth = own ? 8 : 4; way(g, past, k, y);
    }
    g.fillStyle = c.text; g.fillRect(Math.round(head) - 1, 0, 2, h);
    for (let k = 0; k < lines; k++) plug(g, c, head, y(heights[k]), chosen?.line === k ? 14 : 10);
  },
};
