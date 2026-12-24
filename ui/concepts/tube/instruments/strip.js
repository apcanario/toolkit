// tube: one trace, and a peak for each note.
const INKS = ['beam', 'far', 'hot', 'back', 'glow'];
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
/** A note of another kind has data-other on its item. */
const others = part => [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part), { w, ticks, notes } = view, low = 21, line = (ink, wide) => { g.strokeStyle = ink; g.lineWidth = wide; if (ink === c.glow && c.lip) { g.save(); g.translate(0, c.lip); g.lineWidth = 2.5; g.stroke(); g.restore(); } else g.stroke(); };
    for (const { x, on } of ticks) { g.fillStyle = on ? c.beam : c.far; g.fillRect(x - (on ? 1.25 : .5), low, on ? 2.5 : 1, on ? 7 : 4); }
    // the height of the trace is the highest of the peaks at each place, so two notes side by side make two heads
    const peaks = notes.filter(n => !other[n.i]).map(n => n.x);
    g.beginPath(); for (let x = 0; x <= w; x++) { let up = 0; for (const p of peaks) up = Math.max(up, Math.exp(-(((x - p) / 4.2) ** 2))); g[x ? 'lineTo' : 'moveTo'](x, low - 17 * up); }
    line(c.glow, 7); line(c.beam, 2);
    g.fillStyle = c.hot; for (const { i, x } of notes) if (other[i]) { g.fillStyle = c.back; g.fillRect(x - 6.5, 1, 13, low); g.fillStyle = c.hot; g.fillRect(x - 4.5, 2, 9, low - 1); } else { g.fillStyle = c.hot; g.beginPath(); g.arc(x, low - 17, 3, 0, 7); g.fill(); }
  },
};
