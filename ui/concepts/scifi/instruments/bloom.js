// scifi: sheets, bars and plates.
const INKS = ['cut', 'clear', 'second', 'third', 'back', 'sheet', 'rim', 'beat', 'knob'];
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
/** A form in the first sheet: the sheet behind it stands over it at its right, then the glass round the cut, then the cut. shape(dx, dy, more) adds the form as a path. */
function front(g, c, shape, { step = 4, rim = 1.5, ink = c.cut } = {}) {
  const fill = (colour, ...at) => { g.fillStyle = colour; g.beginPath(); shape(...at); g.fill(); };
  fill(c.second, step, -step, 0); fill(c.clear, 0, 0, rim); fill(ink, 0, 0, 0);
}
/** A line of the bloom: voice k through the points. */
const way = (g, points, k, y, dx = 0, dy = 0) => { g.beginPath(); for (const [i, [x, values]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x + dx, y(values[k]) + dy); };
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { h, head, y, lines, heights, stages, past, next, chosen } = view, plate = (x, v, half) => (dx, dy, more) => g.rect(x + dx - half - more, v + dy - half - more, 2 * (half + more), 2 * (half + more));
    for (const s of stages) {
      const own = s.stage === chosen?.stage, x = s.from + 5, wide = s.to - s.from - 14, top = 18, high = h - 28;
      if (own) { g.fillStyle = c.third; g.fillRect(x + 10, top - 10, wide, high); g.fillStyle = c.second; g.fillRect(x + 5, top - 5, wide, high); g.fillStyle = c.sheet; g.fillRect(x, top, wide, high); g.fillStyle = c.rim; g.fillRect(x, top + high - 3, wide, 3); } else { g.fillStyle = c.back; g.fillRect(x, top, wide, high); }
    }
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k, wide = own ? 7 : 3.5;
      way(g, next, k, y); g.strokeStyle = c.second; g.lineWidth = wide; g.stroke();
      way(g, past, k, y, 3, -3); g.strokeStyle = c.second; g.stroke(); way(g, past, k, y); g.strokeStyle = c.cut; g.stroke();
    }
    g.fillStyle = c.second; g.fillRect(head - 3.5, 8, 7, h - 16); g.fillStyle = c.beat; g.fillRect(head - 2, 8, 4, h - 16);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), own = chosen?.line === k; front(g, c, plate(head, v, own ? 11 : 7), { step: own ? 4 : 3 }); if (own) { g.fillStyle = c.knob; g.fillRect(head - 4, v - 4, 8, 8); } }
  },
};
