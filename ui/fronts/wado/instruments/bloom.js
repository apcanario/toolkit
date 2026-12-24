// wado: belts, thin lines and knots.
const TAU = Math.PI * 2, BELTS = ['belt-white', 'accent-gold', 'accent-teal', 'belt-blue', 'accent-orange', 'belt-brown'], INKS = [...BELTS, 'surface-bg', 'text-dim', 'text-primary', 'accent', 'accent-ink'];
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
      if (s.stage === chosen?.stage) { g.globalAlpha = 0.13; g.fillStyle = c.accent; g.fillRect(s.from, 0, s.to - s.from, h); g.globalAlpha = 1; for (const [x, y, a, b] of [[s.from, h - 6, s.to - s.from, 6], [s.from, 0, 2.5, h], [s.to - 2.5, 0, 2.5, h]]) g.fillRect(x, y, a, b); }
      // a place on the floor where a stage begins
      g.strokeStyle = c['text-dim']; g.lineWidth = 1; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(s.from, 14); g.lineTo(s.from, h - 24); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = c['surface-bg']; g.lineWidth = 2; g.beginPath(); g.arc(s.from, h - 18, 4.5, 0, TAU); g.fill(); g.stroke();
    }
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k, belt = c[BELTS[k % 6]];
      way(g, next, k, y); g.strokeStyle = own ? c['accent-ink'] : c['text-dim']; g.lineWidth = own ? 3 : 1.6; g.stroke();
      way(g, past, k, y); g.strokeStyle = own ? c['accent-ink'] : c['text-primary']; g.lineWidth = own ? 16 : 11; g.stroke(); g.strokeStyle = belt; g.lineWidth = own ? 11 : 8.6; g.stroke();
      g.globalAlpha = 0.28; g.strokeStyle = c['text-primary']; g.lineWidth = 0.9; for (const by of [-1.6, 1.6]) { way(g, past, k, v => y(v) + by); g.stroke(); } g.globalAlpha = 1;
    }
    g.fillStyle = c['accent-ink']; g.fillRect(head - 1.25, 0, 2.5, h);
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k;
      g.fillStyle = c['surface-bg']; g.beginPath(); g.roundRect(head - 16, v - 10.5, 32, 21, 10.5); g.fill();
      if (own) { g.strokeStyle = c['accent-ink']; g.lineWidth = 3; g.beginPath(); g.roundRect(head - 20, v - 14.5, 40, 29, 14.5); g.stroke(); }
      g.fillStyle = c['text-primary']; g.beginPath(); g.roundRect(head - 14, v - 8.5, 28, 17, 8.5); g.fill();
      g.strokeStyle = c['surface-bg']; g.lineWidth = 2; g.beginPath(); g.moveTo(head - 5, v + 6); g.lineTo(head, v - 6); g.moveTo(head + 1, v + 6); g.lineTo(head + 6, v - 6); g.stroke();
    }
  },
};
