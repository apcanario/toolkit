// grv: flat lines and caps in a dark window.
const TAU = Math.PI * 2, HUES = ['coral', 'yellow', 'teal', 'blue', 'purple', 'orange'], INKS = [...HUES, 'win', 'wline', 'wmut', 'wtx'];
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
      if (s.stage === chosen?.stage) { g.fillStyle = `color-mix(in srgb, ${c.wtx} 15%, ${c.win})`; g.fillRect(s.from, 0, s.to - s.from, h); g.fillStyle = c.orange; g.beginPath(); g.roundRect(s.from + 4, h - 20, s.to - s.from - 8, 6, 3); g.fill(); }
      g.fillStyle = `color-mix(in srgb, ${c.wmut} 40%, ${c.win})`; g.fillRect(Math.round(s.from), 0, 1.5, h);
    }
    g.lineCap = 'round';
    for (let k = 0; k < lines; k++) {
      const hue = c[HUES[k % 6]], own = chosen?.line === k;
      way(g, next, k, y); g.strokeStyle = `color-mix(in srgb, ${hue} 62%, ${c.win})`; g.lineWidth = own ? 5 : 2.5; g.stroke();
      way(g, past, k, y); g.strokeStyle = hue; g.lineWidth = own ? 11 : 7; g.stroke();
    }
    g.fillStyle = c.wtx; g.fillRect(head - 1, 0, 2, h);
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k;
      g.fillStyle = c.win; g.beginPath(); g.arc(head, v, own ? 15 : 12, 0, TAU); g.fill();
      g.fillStyle = c[HUES[k % 6]]; g.beginPath(); g.arc(head, v, own ? 12.5 : 9.5, 0, TAU); g.fill();
      if (own) { g.strokeStyle = c.wtx; g.lineWidth = 2.5; g.beginPath(); g.arc(head, v, 16.5, 0, TAU); g.stroke(); }
    }
  },
};
