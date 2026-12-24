// wado: places on a way.
const TAU = Math.PI * 2, BELTS = ['belt-white', 'accent-gold', 'accent-teal', 'belt-blue', 'accent-orange', 'belt-brown'], INKS = [...BELTS, 'surface-bg', 'text-dim', 'text-primary', 'accent', 'accent-ink'];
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
    const other = others(part), disc = (x, r, ink) => { g.fillStyle = ink; g.beginPath(); g.arc(x, 14, r, 0, TAU); g.fill(); };
    g.fillStyle = c['text-dim']; g.fillRect(4, 13.2, view.w - 8, 1.6);
    for (const { x, on } of view.ticks) { g.fillStyle = on ? c['accent-ink'] : c['text-dim']; g.fillRect(x - (on ? 1.25 : 0.5), on ? 4 : 10, on ? 2.5 : 1, on ? 20 : 8); }
    for (const { i, x } of view.notes) if (other[i]) { disc(x, 13, c['surface-bg']); disc(x, 11, c.accent); } else { disc(x, 10, c['surface-bg']); disc(x, 8.5, c['text-primary']); disc(x, 6.3, c[BELTS[i % 6]]); }
  },
};
