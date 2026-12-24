// esc: lights in a trough, and one pearl.
const INKS = ['step-of', 'light-of', 'pearl-a', 'pearl-b', 'pearl-c'];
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
    for (const { x, on } of clearOf(view, 10)) { g.fillStyle = on ? c['light-of'] : c['step-of']; g.beginPath(); g.roundRect(x - (on ? 0.75 : 0.5), on ? 7 : 12, on ? 1.5 : 1, on ? 14 : 4, 1); g.fill(); }
    for (const { i, x } of view.notes) {
      if (!other[i]) { g.fillStyle = c['light-of']; g.beginPath(); g.roundRect(x - 3.5, 4, 7, 20, 3.5); g.fill(); continue; }
      const a = 8, b = 8, pearl = g.createRadialGradient(x - 2.5, 14 - b * 0.4, 0, x, 14, b + 1);
      pearl.addColorStop(0, c['pearl-a']); pearl.addColorStop(0.45, c['pearl-a']); pearl.addColorStop(1, c['pearl-b']);
      g.fillStyle = pearl; g.strokeStyle = c['pearl-c']; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x - a, 14 - b, 2 * a, 2 * b, a); g.fill(); g.stroke();
    }
  },
};
