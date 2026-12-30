// grv: flat colours. A hit: the cap has the colour of its instrument and an orange edge, and its line is lit on both sides of it.
const TAU = Math.PI * 2, HUES = ['coral', 'yellow', 'teal', 'blue', 'purple', 'orange'], INKS = [...HUES, 'win', 'wmut', 'wtx'];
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
    const { radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4;
    g.strokeStyle = c.wmut; g.lineWidth = 1.5; for (const { at, on } of marks) if (on) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(A(at)) * R * 1.05, y0 + Math.sin(A(at)) * R * 1.05); g.stroke(); }
    rings.forEach(({ radius: r, dots }, i) => {
      const hue = c[HUES[i % 6]], ring = () => { g.beginPath(); g.arc(x0, y0, r, 0, TAU); g.stroke(); };
      g.lineWidth = 2; g.strokeStyle = `color-mix(in srgb, ${c.wmut} 45%, ${c.win})`; ring();
      for (const { at, level: own } of dots) {
        const long = Math.min(0.3, 58 / (TAU * r)), x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r;
        g.lineCap = 'round'; g.strokeStyle = `color-mix(in srgb, ${hue} 52%, ${c.win})`; g.lineWidth = 7; g.beginPath(); g.arc(x0, y0, r, A(at - long), A(at)); g.stroke();
        const lit = Math.min(1, own * 1.6), cap = (a, b, ink, round) => { g.fillStyle = ink; g.beginPath(); g.roundRect(-a, -b, 2 * a, 2 * b, round); g.fill(); };
        g.lineCap = 'butt'; if (lit) { const reach = Math.min(0.2, 34 / (TAU * r)); g.globalAlpha = lit; g.strokeStyle = hue; g.lineWidth = 7; g.beginPath(); g.arc(x0, y0, r, A(at - reach), A(at + reach)); g.stroke(); g.globalAlpha = 1; }
        // the cap lies across its line
        g.save(); g.translate(x, y); g.rotate(A(at));
        if (lit) { g.globalAlpha = lit; cap(15, 10.5, c.orange, 5); g.globalAlpha = 1; }
        cap(12.5, 8, c.win, 4); cap(11, 6.5, c.wtx, 3); if (lit) { g.globalAlpha = lit; cap(11, 6.5, hue, 3); g.globalAlpha = 1; }
        g.fillStyle = c.win; g.fillRect(-7, -0.9, 14, 1.8);
        g.restore();
      }
    });
    g.fillStyle = c.wtx; g.beginPath(); g.arc(x0, y0, 3, 0, TAU); g.fill();
  },
};
