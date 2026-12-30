// esc: the troughs, their light and the pearls. Nothing glows but what a hand has picked.
const TAU = Math.PI * 2, INKS = ['cut', 'edge-of', 'light-of', 'pane', 'line', 'ring', 'pearl-a', 'pearl-b', 'pearl-c'];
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
      if (s.stage === chosen?.stage) { g.fillStyle = c.pane; g.strokeStyle = c['light-of']; g.lineWidth = 1.5; g.beginPath(); g.roundRect(s.from + 2, 9, s.to - s.from - 4, h - 18, 14); g.fill(); g.stroke(); g.fillStyle = c['light-of']; for (const v of [15, h - 20]) { g.beginPath(); g.roundRect(s.from + 12, v, s.to - s.from - 24, 5, 2.5); g.fill(); } }
      g.fillStyle = c['edge-of']; g.beginPath(); g.roundRect(s.from - 1, h - 26, 2, 14, 1); g.fill();
    }
    g.lineCap = 'round';
    for (let k = 0; k < lines; k++) {
      const wide = chosen?.line === k ? 3 : 0;
      // the empty trough: a cut, and the light on its lower side
      way(g, next, k, v => y(v) + 1.6); g.strokeStyle = c['edge-of']; g.lineWidth = 3.5 + wide / 2; g.stroke();
      way(g, next, k, y); g.strokeStyle = c.cut; g.lineWidth = 3.5 + wide / 2; g.stroke();
      way(g, past, k, y); g.lineWidth = 7 + wide; g.stroke();
      way(g, past, k, y); g.strokeStyle = c['light-of']; g.lineWidth = 4 + wide; g.stroke();
    }
    g.fillStyle = c.line; g.fillRect(head - 1, 14, 2, h - 28);
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k, r = own ? 8 : 6.5, pearl = g.createRadialGradient(head - r * 0.35, v - r * 0.4, 0, head, v, r + 0.5);
      if (own) { g.strokeStyle = c.ring; g.lineWidth = 2.5; g.beginPath(); g.arc(head, v, 12.5, 0, TAU); g.stroke(); }
      pearl.addColorStop(0, c['pearl-a']); pearl.addColorStop(0.45, c['pearl-a']); pearl.addColorStop(1, c['pearl-b']);
      g.fillStyle = pearl; g.strokeStyle = c['pearl-c']; g.lineWidth = 1.5; g.beginPath(); g.arc(head, v, r, 0, TAU); g.fill(); g.stroke();
    }
  },
};
