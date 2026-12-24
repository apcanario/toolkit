// minimal: a hit goes in steps, as all that moves in this look: an open square of the one red stands round the disc, then its corners, and it is gone.
const TAU = Math.PI * 2, INKS = ['ink', 'thin', 'hand'];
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
    const { rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4;
    for (const { radius: r, dots } of rings) {
      g.strokeStyle = c.thin; g.lineWidth = 1; g.beginPath(); g.arc(x0, y0, r, 0, TAU); g.stroke();
      for (const { at, level } of dots) {
        g.strokeStyle = c.ink; g.lineWidth = 6; g.beginPath(); g.arc(x0, y0, r, A(at - Math.min(0.3, 58 / (TAU * r))), A(at)); g.stroke();
        const x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r;
        g.fillStyle = c.ink; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill();
        if (level > 0.15) { g.strokeStyle = c.hand; g.lineWidth = level > 0.5 ? 3.5 : 2; g.setLineDash(level > 0.5 ? [] : [6, 16, 6, 0]); g.beginPath(); g.rect(x - 14, y - 14, 28, 28); g.stroke(); g.setLineDash([]); }
      }
    }
  },
};
