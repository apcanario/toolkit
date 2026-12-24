// grv: caps on a scale.
const TAU = Math.PI * 2, HUES = ['coral', 'yellow', 'teal', 'blue', 'purple', 'orange'], INKS = [...HUES, 'win', 'wmut', 'wtx'];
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
/** The steps, but for the short ones that touch a note. */
const clearOf = ({ ticks, notes }, by) => ticks.filter(t => t.on || notes.every(n => Math.abs(n.x - t.x) > by));
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part), dim = `color-mix(in srgb, ${c.wmut} 55%, ${c.win})`;
    for (const { x, on } of clearOf(view, 12)) { g.fillStyle = on ? c.wmut : dim; g.beginPath(); g.roundRect(x - (on ? 1.25 : 0.75), on ? 3 : 11, on ? 2.5 : 1.5, on ? 22 : 6, 1); g.fill(); }
    for (const { i, x } of view.notes) {
      g.fillStyle = c.win; g.beginPath(); if (other[i]) g.roundRect(x - 8, 0, 16, 28, 5); else g.arc(x, 14, 11, 0, TAU); g.fill();
      g.fillStyle = other[i] ? c.wtx : c[HUES[i % 6]]; g.beginPath(); if (other[i]) g.roundRect(x - 6, 1, 12, 26, 3.5); else g.arc(x, 14, 8.5, 0, TAU); g.fill();
    }
  },
};
