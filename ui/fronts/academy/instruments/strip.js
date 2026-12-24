// academy: diamonds on an axis.
const TONES = ['red', 'gold', 'teal', 'blue', 'purple', 'orange'], INKS = [...TONES, 'fg', 'card', 'muted'];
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
    g.fillStyle = c.muted; g.fillRect(0, 13.25, view.w, 1.5);
    for (const { x, on } of clearOf(view, 11)) { g.fillStyle = on ? c.fg : c.muted; g.fillRect(x - (on ? 0.9 : 0.5), on ? 3 : 14, on ? 1.8 : 1, on ? 22 : 5); }
    g.lineWidth = 2; g.strokeStyle = c.card;
    for (const { i, x } of view.notes) { g.fillStyle = other[i] ? c.fg : c[TONES[i % 6]]; g.beginPath(); if (other[i]) g.rect(x - 4.5, 2, 9, 24); else { g.moveTo(x, 4.5); g.lineTo(x + 9.5, 14); g.lineTo(x, 23.5); g.lineTo(x - 9.5, 14); g.closePath(); } g.stroke(); g.fill(); }
  },
};
