// grv: flat colours. A hit: the line of the instrument has its colour all round, and a ring runs out of the cap, as from a pad.
const TAU = Math.PI * 2, HUES = ['coral', 'yellow', 'teal', 'blue', 'purple', 'orange'], INKS = [...HUES, 'win', 'wline', 'wmut', 'wtx'];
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
  frame(part, view, still) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4;
    g.strokeStyle = c.wmut; g.lineWidth = 1.5; for (const { at, on } of marks) if (on) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(A(at)) * R * 1.05, y0 + Math.sin(A(at)) * R * 1.05); g.stroke(); }
    rings.forEach(({ radius: r, level, dots }, i) => {
      const hue = c[HUES[i % 6]], ring = () => { g.beginPath(); g.arc(x0, y0, r, 0, TAU); g.stroke(); };
      g.lineWidth = 2; g.strokeStyle = `color-mix(in srgb, ${c.wmut} 45%, ${c.win})`; ring();
      if (level) { g.globalAlpha = level; g.strokeStyle = hue; ring(); g.globalAlpha = 1; }
      for (const { at, level: own } of dots) {
        const long = Math.min(0.3, 58 / (TAU * r)), x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r;
        g.lineCap = 'round'; g.strokeStyle = `color-mix(in srgb, ${hue} 52%, ${c.win})`; g.lineWidth = 7; g.beginPath(); g.arc(x0, y0, r, A(at - long), A(at)); g.stroke();
        g.fillStyle = hue; g.beginPath(); g.arc(x, y, 8.5, 0, TAU); g.fill();
        if (own) { g.globalAlpha = Math.min(1, own * 1.5); g.strokeStyle = c.wtx; g.lineWidth = 2; g.beginPath(); g.arc(x, y, still ? 13 : 10 + 7 * (1 - own), 0, TAU); g.stroke(); g.globalAlpha = 1; }
      }
    });
    g.fillStyle = c.wtx; g.beginPath(); g.arc(x0, y0, 3, 0, TAU); g.fill();
  },
};
