// wado: ways, belts and places. A hit: the place is the red sun for a moment, with one ring round it.
const TAU = Math.PI * 2, BELTS = ['belt-white', 'accent-gold', 'accent-orange', 'accent-teal', 'belt-blue', 'belt-brown'], INKS = [...BELTS, 'surface-bg', 'text-dim', 'text-primary', 'accent', 'accent-ink'];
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
    const { radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, ring = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
    g.strokeStyle = c['accent-ink']; g.lineWidth = 2; for (const { at, on } of marks) if (on) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(A(at)) * R * 1.09, y0 + Math.sin(A(at)) * R * 1.09); g.stroke(); }
    g.strokeStyle = c['text-dim']; g.lineWidth = 1.4; g.globalAlpha = 0.75; for (const { radius: r } of rings) { ring(x0, y0, r); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = c['surface-bg']; g.lineWidth = 2; ring(x0, y0, 5); g.fill(); g.stroke();
    rings.forEach(({ radius: r, dots }, i) => {
      for (const { at, level } of dots) {
        const long = Math.min(0.3, 66 / (TAU * r)), x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r, belt = (ink, wide, to) => { g.strokeStyle = ink; g.lineWidth = wide; g.beginPath(); g.arc(x0, y0, to, A(at - long), A(at)); g.stroke(); };
        belt(c['text-primary'], 11, r); belt(c[BELTS[i % 6]], 8.6, r);
        // the two seams of a belt
        g.globalAlpha = 0.28; belt(c['text-primary'], 0.9, r - 1.6); belt(c['text-primary'], 0.9, r + 1.6); g.globalAlpha = 1;
        if (level > 0) { g.globalAlpha = Math.min(1, level * 1.6); g.strokeStyle = c['accent-ink']; g.lineWidth = 2.5; ring(x, y, 15); g.stroke(); g.globalAlpha = 1; }
        g.fillStyle = level > 0.3 ? c.accent : c['surface-bg']; g.strokeStyle = level > 0.3 ? c.accent : c['text-primary']; g.lineWidth = 2.4; ring(x, y, 7.5); g.fill(); g.stroke();
      }
    });
  },
};
