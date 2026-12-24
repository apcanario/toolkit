// scifi: plates on a long sheet.
const INKS = ['cut', 'clear', 'second', 'third', 'rim', 'on-cut'];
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
/** A form in the first sheet: the sheet behind it stands over it at its right, then the glass round the cut, then the cut. shape(dx, dy, more) adds the form as a path. */
function front(g, c, shape, { step = 4, rim = 1.5, ink = c.cut } = {}) {
  const fill = (colour, ...at) => { g.fillStyle = colour; g.beginPath(); shape(...at); g.fill(); };
  fill(c.second, step, -step, 0); fill(c.clear, 0, 0, rim); fill(ink, 0, 0, 0);
}
/** A note of another kind has data-other on its item. */
const others = part => [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part);
    for (const { x, on } of view.ticks) { g.fillStyle = on ? c.rim : c.second; g.fillRect(x - (on ? 2 : 1), on ? 18 : 24, on ? 4 : 2, on ? 10 : 4); }
    // the bass first: a voice that stands on it is seen
    for (const { i, x } of [...view.notes].sort((a, b) => other[b.i] - other[a.i])) front(g, c, (dx, dy, more) => { const half = other[i] ? 10 : 5; g.rect(x + dx - half - more, 5 + dy - more, 2 * (half + more), 19 + 2 * more); }, { step: 3 });
  },
};
