// tube: traces, the posts of the stages and the hand of now.
const INKS = ['beam', 'far', 'deep', 'back', 'lit', 'hot', 'signal', 'glow'];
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
  c.lip = parseFloat(style.getPropertyValue('--lip')) || 0; // by day a line has a lit lip under it, by night a glow round it
  return [g, c];
}
/** A line of the bloom: voice k through the points. */
const way = (g, points, k, y) => { g.beginPath(); for (const [i, [x, values]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x, y(values[k])); };
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { h, w, head, y, lines, heights, stages, past, next, chosen } = view, line = (ink, wide) => { g.strokeStyle = ink; g.lineWidth = wide; if (ink === c.glow && c.lip) { g.save(); g.translate(0, c.lip); g.lineWidth = 2.5; g.stroke(); g.restore(); } else g.stroke(); }, point = (x, v, r) => { g.beginPath(); g.arc(x, v, r, 0, 7); g.fill(); };
    const dash = (getComputedStyle(part).getPropertyValue('--dash').match(/\d+/g) ?? []).map(Number); // the pen breaks a line that is still to come
    // a stage begins at each post; the one that is picked is a plate
    for (const s of stages) {
      if (s.stage === chosen?.stage) { g.fillStyle = c.lit; g.fillRect(s.from + 2, 9, s.to - s.from - 4, h - 18); g.beginPath(); g.rect(s.from + 2, 9, s.to - s.from - 4, h - 18); line(c.beam, 2.5); g.fillStyle = c.beam; g.fillRect(s.from + 2, h - 15, s.to - s.from - 4, 6); }
      g.beginPath(); g.moveTo(s.from, h - 9); g.lineTo(s.from, h - 26); line(c.beam, 1.75); g.beginPath(); g.moveTo(s.from, h - 26); g.lineTo(s.from, 9); line(c.deep, 1);
    }
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      way(g, next, k, y); g.setLineDash(dash); line(own ? c.beam : c.far, own ? 2 : 1.25); g.setLineDash([]);
      way(g, past, k, y); line(c.glow, own ? 12 : 8); line(own ? c.signal : c.beam, own ? 4.5 : 2.25);
    }
    g.beginPath(); g.moveTo(head, 9); g.lineTo(head, h - 9); line(c.hot, 1.75);
    g.fillStyle = c.hot; g.beginPath(); g.moveTo(head - 8, 6); g.lineTo(head + 8, 6); g.lineTo(head, 17); g.closePath(); g.fill();
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), own = chosen?.line === k; g.fillStyle = c.back; point(head, v, 9); g.fillStyle = own ? c.signal : c.hot; point(head, v, own ? 7 : 5.5); if (own) { g.beginPath(); g.arc(head, v, 13, 0, 7); line(c.signal, 2.25); } }
  },
};
