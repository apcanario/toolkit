// scifi: small rings on a ruler.
const TAU = Math.PI * 2, INKS = ['soft', 'val', 'hi'];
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
    for (const { x, on } of view.ticks) { g.fillStyle = on ? c.val : c.soft; g.fillRect(x - (on ? 2 : 0.5), on ? 19 : 23, on ? 4 : 1, on ? 9 : 5); }
    for (const { i, x } of view.notes) {
      if (other[i]) { g.fillStyle = c.hi; g.fillRect(x - 4.5, 0, 9, 17); g.beginPath(); g.moveTo(x - 4.5, 17); g.lineTo(x + 4.5, 17); g.lineTo(x, 22); g.fill(); } else { g.fillStyle = c.hi; g.beginPath(); g.arc(x, 8.5, 2.6, 0, TAU); g.fill(); g.strokeStyle = c.hi; g.lineWidth = 2; for (const from of [0.35, 0.35 + Math.PI]) { g.beginPath(); g.arc(x, 8.5, 7, from, from + 2.45); g.stroke(); } g.fillRect(x - 0.75, 17, 1.5, 4); }
    }
  },
};
