// ram: boxes on a rule.
const HUES = ['sports', 'coaching', 'work', 'personal', 'family'], INKS = [...HUES, 'press', 'line', 'ground'];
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
    const other = others(part);
    g.fillStyle = c.line; g.fillRect(0, 25, view.w, 3);
    for (const { x, on } of clearOf(view, 11)) g.fillRect(Math.round(x) - (on ? 1.5 : 0.5), on ? 9 : 20, on ? 3 : 1, on ? 16 : 5);
    for (const { i, x } of view.notes) {
      const [a, top, foot] = other[i] ? [6, 0, 28] : [8, 4, 20];
      g.fillStyle = c.ground; g.fillRect(x - a - 2, top - 2, 2 * a + 4, foot - top + 4); g.fillStyle = c.line; g.fillRect(x - a, top, 2 * a, foot - top);
      if (!other[i]) { g.fillStyle = c[HUES[i % 5]]; g.fillRect(x - a + 2, top + 2, 2 * a - 4, foot - top - 4); }
    }
  },
};
