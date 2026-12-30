// academy: a chart that goes on.
const TONES = ['red', 'gold', 'teal', 'blue', 'purple', 'orange'], INKS = [...TONES, 'fg', 'card', 'muted', 'line', 'line-2'];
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
    const { w, h, head, y, lines, heights, stages, past, next, chosen } = view, foot = h - 14, tone = k => c[TONES[k % 6]];
    g.fillStyle = c.line; for (let v = 14; v < foot; v += (foot - 14) / 8) g.fillRect(0, Math.round(v), w, 1);
    for (const s of stages) {
      if (s.stage === chosen?.stage) { g.fillStyle = c.fg; g.globalAlpha = 0.09; g.fillRect(s.from, 0, s.to - s.from, foot); g.globalAlpha = 1; g.fillRect(s.from, 0, 1.5, foot); g.fillRect(s.to - 1.5, 0, 1.5, foot); g.fillRect(s.from, foot - 4, s.to - s.from, 4); }
      g.fillStyle = c['line-2']; g.fillRect(Math.round(s.from), 0, 1, foot); g.fillStyle = c.muted; for (let q = 0; q < 4; q++) g.fillRect(Math.round(s.from + (s.to - s.from) * q / 4), foot, 1, q ? 4 : 9);
    }
    // the ground under a line that was measured, as far as the next one
    for (let k = 0; k < lines; k++) { way(g, past, k, y); if (k) for (let i = past.length - 1; i >= 0; i--) g.lineTo(past[i][0], y(past[i][1][k - 1])); else { g.lineTo(head, foot); g.lineTo(0, foot); } g.closePath(); g.globalAlpha = 0.11; g.fillStyle = tone(k); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = c.muted; g.fillRect(0, foot, w, 1.5);
    for (let k = 0; k < lines; k++) {
      const wide = chosen?.line === k ? 3 : 0;
      g.strokeStyle = tone(k);
      g.setLineDash([6, 5]); g.lineDashOffset = -head; way(g, next, k, y); g.lineWidth = 1.8 + wide * 0.6; g.stroke(); g.setLineDash([]);
      way(g, past, k, y); g.lineWidth = 3.4 + wide; g.stroke();
    }
    g.fillStyle = c.fg; g.fillRect(head - 0.75, 0, 1.5, foot);
    const diamond = (v, d) => { g.beginPath(); g.moveTo(head, v - d); g.lineTo(head + d, v); g.lineTo(head, v + d); g.lineTo(head - d, v); g.closePath(); };
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k;
      if (own) { diamond(v, 13); g.fillStyle = c.card; g.fill(); g.strokeStyle = c.fg; g.lineWidth = 1.5; g.stroke(); }
      g.beginPath(); g.arc(head, v, own ? 5 : 6, 0, Math.PI * 2); g.fillStyle = tone(k); g.fill(); g.strokeStyle = c.card; g.lineWidth = 2; g.stroke();
    }
  },
};
