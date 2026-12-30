// rdr: the strip of the app, line for line (screen.js:141-144).
const HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], INKS = [...HUES, 'tx', 'step-of', 'note-line'];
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
/** A note of another kind has data-other on its item. */
const others = part => [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part);
    for (const { x, on } of view.ticks) { g.fillStyle = on ? c['note-line'] : c['step-of']; g.fillRect(Math.round(x), on ? 6 : 11, 1, on ? 16 : 6); }
    for (const { i, x } of view.notes) { g.fillStyle = other[i] ? c.tx : c[HUES[i % 6]]; if (other[i]) g.fillRect(Math.round(x) - 4, 5, 9, 18); else g.fillRect(Math.round(x) - 3, 10, 7, 7); }
  },
};
