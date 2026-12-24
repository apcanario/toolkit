// rstr: discs on rules.
const TAU = Math.PI * 2, INKS = ['disk', 'second', 'type', 'sheet'];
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
    const other = others(part), disc = (x, r) => { g.beginPath(); g.arc(x, 14, r, 0, TAU); g.fill(); };
    for (const { x, on } of clearOf(view, 12)) { g.fillStyle = on ? c.disk : c.type; g.fillRect(x - (on ? 2 : 0.5), on ? 0 : 20, on ? 4 : 1, on ? 28 : 8); }
    for (const { i, x } of view.notes) if (other[i]) { g.fillStyle = c.sheet; g.fillRect(x - 9, 0, 18, 28); g.fillStyle = c.type; g.fillRect(x - 7, 0, 14, 28); } else { g.fillStyle = c.sheet; disc(x, 11); g.fillStyle = c.second; disc(x, 9); }
  },
};
