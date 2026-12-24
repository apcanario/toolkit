// portfolio: plates on the edge of a map.
const INKS = ['ink', 'orange', 'ground'];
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
    const other = others(part), plate = (x, top, wide, high, ink) => { g.fillStyle = ink; g.fillRect(x - wide / 2, top, wide, high); };
    g.fillStyle = c.ink; g.fillRect(0, 25, view.w, 3);
    for (const { x, on } of clearOf(view, 11)) g.fillRect(x - (on ? 1.5 : 0.75), on ? 6 : 18, on ? 3 : 1.5, on ? 20 : 8);
    for (const { i, x } of view.notes) if (other[i]) { plate(x, 0, 20, 28, c.ground); plate(x, 0, 16, 28, c.ink); plate(x, 12.75, 9, 2.5, c.ground); plate(x, 9.5, 2.5, 9, c.ground); } else { plate(x, 2, 20, 20, c.ground); plate(x, 4, 16, 16, c.ink); plate(x, 6, 12, 12, c.orange); }
  },
};
