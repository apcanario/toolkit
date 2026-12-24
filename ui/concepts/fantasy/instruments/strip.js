// fantasy: brass in a slot.
const TAU = Math.PI * 2, INKS = ['scribe', 'shine', 'shade', 'flame', 'heart', 'rim', 'brass'];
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
    for (const { x, on } of clearOf(view, 13)) if (on) { g.fillStyle = c.rim; g.beginPath(); g.roundRect(x - 2.5, 3, 5, 22, 2.5); g.fill(); g.fillStyle = c.heart; g.beginPath(); g.roundRect(x - 1, 5, 2, 18, 1); g.fill(); } else { g.fillStyle = c.scribe; g.fillRect(x - 0.5, 11, 1, 6); }
    for (const { i, x } of view.notes) {
      const [a, b] = other[i] ? [9, 13.5] : [10, 10], shape = (dx, dy) => { g.beginPath(); g.roundRect(x - a + dx, 14 - b + dy, 2 * a, 2 * b, other[i] ? 4 : a); g.fill(); }, boss = g.createRadialGradient(x - a * 0.4, 14 - b * 0.45, 0, x, 14, b + 1);
      g.fillStyle = c.shade; shape(1.5, 1.5);
      boss.addColorStop(0, c.heart); boss.addColorStop(0.45, c.brass); boss.addColorStop(1, `color-mix(in srgb, ${c.brass} 58%, #000)`);
      g.fillStyle = boss; shape(0, 0);
      if (other[i]) { g.strokeStyle = c.heart; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x - a + 0.75, 14 - b + 0.75, 2 * a - 1.5, 2 * b - 1.5, 3.5); g.stroke(); } else { g.strokeStyle = c.shade; g.lineWidth = 1; g.beginPath(); g.arc(x, 14, 5, 0, TAU); g.stroke(); }
    }
  },
};
