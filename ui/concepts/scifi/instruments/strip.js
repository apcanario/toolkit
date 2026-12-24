// scifi: diamonds on a scale.
const INKS = ['beam', 'faint', 'words', 'air'];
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
    const other = others(part), diamond = (x, d) => { g.beginPath(); g.moveTo(x, 14 - d); g.lineTo(x + d, 14); g.lineTo(x, 14 + d); g.lineTo(x - d, 14); g.closePath(); };
    for (const { x, on } of clearOf(view, 12)) { g.fillStyle = on ? c.beam : c.faint; g.fillRect(x - (on ? 1 : 0.5), on ? 2 : 21, on ? 2 : 1, on ? 26 : 7); }
    for (const { i, x } of view.notes) { g.fillStyle = c.air; if (other[i]) { g.fillRect(x - 7.5, 0, 15, 28); g.fillStyle = c.words; g.fillRect(x - 5, 1, 10, 26); } else { diamond(x, 13); g.fill(); diamond(x, 9.5); g.fill(); g.strokeStyle = c.words; g.lineWidth = 2; g.stroke(); } }
  },
};
