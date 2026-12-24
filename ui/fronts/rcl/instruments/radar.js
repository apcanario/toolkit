// rcl: each circle has its points, and they stand still: they get large as the one that turns goes by.
const TAU = Math.PI * 2, INKS = ['fg', 'bg', 'red', 'line', 'back'];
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
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, point = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
    g.strokeStyle = c.line; g.beginPath(); for (const { radius: r } of rings) point(x0, y0, r); g.stroke();
    g.strokeStyle = c.fg; g.beginPath(); for (const { at, on } of marks) if (on) { g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(A(at)) * R * 1.1, y0 + Math.sin(A(at)) * R * 1.1); } g.stroke();
    for (const { radius: r, dots } of rings) {
      const n = Math.max(6, Math.round(TAU * r / 11)), reach = Math.min(0.5, 96 / (TAU * r));
      g.fillStyle = c.back; g.beginPath(); for (let i = 0; i < n; i++) point(x0 + Math.cos(A(i / n)) * r, y0 + Math.sin(A(i / n)) * r, 1.2); g.fill();
      g.fillStyle = c.fg; g.beginPath();
      for (let i = 0; i < n; i++) { const near = Math.max(0, ...dots.map(({ at }) => 1 - (((at - i / n) % 1 + 1) % 1) / reach)); if (near && near < 1 - (dots.some(d => d.level) ? 17 : 13) / Math.max(18, reach * TAU * r)) point(x0 + Math.cos(A(i / n)) * r, y0 + Math.sin(A(i / n)) * r, 1.2 + 3.8 * near ** 1.5); }
      g.fill();
      for (const { at, level } of dots) {
        const x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r;
        g.fillStyle = c.bg; g.beginPath(); point(x, y, 9); g.fill();
        g.fillStyle = level ? c.red : c.fg; g.beginPath(); point(x, y, 7); g.fill();
        if (level) { g.strokeStyle = c.red; g.lineWidth = 1.5; g.globalAlpha = Math.min(1, level * 2); g.beginPath(); point(x, y, 12); g.stroke(); g.globalAlpha = 1; g.lineWidth = 1; }
      }
    }
    g.fillStyle = c.fg; g.beginPath(); point(x0, y0, 2.5); g.fill();
  },
};
