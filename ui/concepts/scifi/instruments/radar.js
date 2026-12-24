// scifi: round sheets, and a disc in front for each dot. Warm is only what sounds now.
const TAU = Math.PI * 2;
const INKS = ['cut', 'clear', 'second', 'third', 'back', 'beat'];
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
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, at = (t, r) => [x0 + Math.cos(A(t)) * r, y0 + Math.sin(A(t)) * r];
    // five sheets, one on the other
    g.fillStyle = c.back; g.globalAlpha = 0.6;
    for (const { radius: r } of rings) { g.beginPath(); g.arc(x0, y0, r, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
    // where a dot is heard
    g.strokeStyle = c.second; g.lineWidth = 5;
    for (const { at: t, on } of marks) if (on) { g.beginPath(); g.moveTo(...at(t, R / rings.length * 0.5)); g.lineTo(...at(t, R * 1.09)); g.stroke(); }
    for (const { radius: r, dots } of rings) for (const { at: t, level } of dots) {
      // the way that it came: two pieces, the near one is stronger
      const long = Math.min(0.2, 40 / (TAU * r)), [x, y] = at(t, r);
      for (const [from, ink] of [[1, c.third], [0.5, c.second]]) { g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.arc(x0, y0, r, A(t - long * from), A(t)); g.stroke(); }
      front(g, c, (dx, dy, more) => g.arc(x + dx, y + dy, (level ? 8 + 5 * level : 7) + more, 0, TAU), { step: 3, ink: level ? c.beat : c.cut });
    }
  },
};
