// scifi: small rings on a ruler.
const TAU = Math.PI * 2, INKS = ['rest', 'soft', 'val', 'hi', 'air'];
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
    for (const { x, on } of clearOf(view, 12)) { g.fillStyle = on ? c.val : c.soft; g.fillRect(x - (on ? 1.5 : 0.5), on ? 2 : 20, on ? 3 : 1, on ? 24 : 6); }
    for (const { i, x } of view.notes) {
      g.fillStyle = c.air; g.beginPath(); g.arc(x, 14, 13, 0, TAU); g.fill();
      if (other[i]) { g.fillRect(x - 8, 0, 16, 28); g.fillStyle = c.hi; g.fillRect(x - 5, 1, 10, 26); } else { g.fillStyle = c.hi; g.beginPath(); g.arc(x, 14, 3.4, 0, TAU); g.fill(); g.strokeStyle = c.hi; g.lineWidth = 2.2; for (const from of [0.35, 0.35 + Math.PI]) { g.beginPath(); g.arc(x, 14, 9.5, from, from + 2.45); g.stroke(); } }
    }
  },
};
