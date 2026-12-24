// fantasy: a rule with its lines, open cuts for the chord, and a plug for each voice.
const TAU = Math.PI * 2, INKS = ['line', 'shade', 'slot', 'lit', 'brass', 'raised'];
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
/** A note of another kind has data-other on its item. */
const others = part => [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
export const look = {
  // the voices are over the steps, so that no step is hidden
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part), box = (ink, x, y, w, h) => { g.fillStyle = ink; g.fillRect(x, y, w, h); };
    for (const { x, on } of view.ticks) if (on) { box(c.slot, x - 3.5, 18, 7, 9.5); box(c.lit, x - 2, 19.5, 4, 6.5); } else box(c.line, Math.round(x) - 0.5, 22, 1, 5);
    for (const { i, x } of view.notes) {
      if (!other[i]) { plug(g, c, x, 9.5, 8); continue; }
      box(c.shade, x - 6, 3, 14, 15); box(c.slot, x - 7, 1.5, 14, 16); box(c.raised, x - 6, 2.5, 12, 14); box(c.brass, x - 1.5, 4.5, 3, 10);
    }
  },
};
