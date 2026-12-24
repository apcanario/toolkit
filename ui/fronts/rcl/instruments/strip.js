// rcl: points on a thread.
const TAU = Math.PI * 2, INKS = ['fg', 'bg', 'back'];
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
    const other = others(part), point = (x, r, ink) => { g.fillStyle = ink; g.beginPath(); g.arc(x, 14, r, 0, TAU); g.fill(); };
    g.fillStyle = c.fg; g.fillRect(0, 13.5, view.w, 1);
    for (const { x, on } of view.ticks) if (on) { g.fillStyle = c.fg; g.fillRect(x - 0.5, 3, 1, 22); } else point(x, 1.4, c.back);
    for (const { i, x } of view.notes) {
      point(x, other[i] ? 13 : 10, c.bg); point(x, 7.5, c.fg);
      if (other[i]) { g.strokeStyle = c.fg; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, 14, 13, 4.5, -0.42, 0, TAU); g.stroke(); point(x, 5.5, c.bg); point(x, 4, c.fg); }
    }
  },
};
