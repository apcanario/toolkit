// portfolio: contours of one peak. No line of the land moves: the marks go round on it, and before one that sounds the line is orange until the note is over.
const TAU = Math.PI * 2, INKS = ['ink', 'orange', 'ground', 'quiet'];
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
const kept = new WeakMap();
/** What stands still is drawn one time for each size and each set of inks. */
function stands(g, key, paint) {
  let one = kept.get(g);
  key += ` ${g.canvas.width} ${g.canvas.height}`; // a page that is made larger has more dots in the same size
  if (one?.key !== key) { one = { key, on: Object.assign(document.createElement('canvas'), { width: g.canvas.width, height: g.canvas.height }) }; const p = one.on.getContext('2d'); p.setTransform(g.getTransform()); paint(p); kept.set(g, one); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(one.on, 0, 0); g.restore();
}
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, gap = R / rings.length;
    // the edge of a hill is not a circle: three slow waves go round it, and the lines between two contours follow both
    const far = (r, a) => r + Math.min(r * 0.1, 6) * (0.6 * Math.sin(2 * a + r / 70) + 0.45 * Math.sin(3 * a - r / 34) + 0.3 * Math.sin(7 * a + r / 21)), at = (r, a) => [x0 + Math.cos(a) * far(r, a), y0 + Math.sin(a) * far(r, a)];
    const line = (p, r, from = 0, to = TAU) => { const n = Math.max(4, Math.ceil((to - from) / TAU * 120)); p.beginPath(); for (let k = 0; k <= n; k++) p[k ? 'lineTo' : 'moveTo'](...at(r, from + (to - from) * k / n)); p.stroke(); };
    stands(g, `${w} ${h} ${rings.length} ${c.ink}`, p => {
      // the land goes on to the edge of the sheet
      p.strokeStyle = c.ink; p.globalAlpha = 0.42; p.lineWidth = 1;
      for (let r = gap * 0.34; r < Math.hypot(w, h) / 2 + gap; r += gap / 3) if (Math.abs(r / gap - Math.round(r / gap)) > 0.05 && (r < R || r > R * 1.24)) line(p, r);
      p.globalAlpha = 1; p.lineWidth = 2; for (const { radius: r } of rings) line(p, r);
    });
    for (const { radius: r, dots } of rings) {
      for (const { at: head, level: own } of dots) {
        g.strokeStyle = c.ink; g.lineWidth = 6; line(g, r, A(head - Math.min(0.3, 62 / (TAU * r))), A(head));
        if (own) { g.strokeStyle = c.orange; g.lineWidth = 1.5 + 3.5 * own; line(g, r, A(head), A(head + Math.min(0.3, 76 / (TAU * r)))); }
        const [x, y] = at(r, A(head)), s = Math.round(8 + 3 * own);
        g.fillStyle = c.ground; g.fillRect(x - s - 3, y - s - 3, 2 * s + 6, 2 * s + 6); g.fillStyle = c.ink; g.fillRect(x - s - 1, y - s - 1, 2 * s + 2, 2 * s + 2); g.fillStyle = c.orange; g.fillRect(x - s + 1, y - s + 1, 2 * s - 2, 2 * s - 2);
      }
    }
    g.fillStyle = c.ink; g.fillRect(x0 - 6, y0 - 1.5, 12, 3); g.fillRect(x0 - 1.5, y0 - 6, 3, 12);
  },
};
