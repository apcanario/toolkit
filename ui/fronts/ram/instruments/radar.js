// ram: five hues, black rules, and boxes. A box that sounds is large, with paper round its middle; then it is smaller, and then a black box again.
const TAU = Math.PI * 2, HUES = ['sports', 'coaching', 'family', 'work', 'personal'], INKS = [...HUES, 'press', 'stock', 'line'];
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
    const { w, h, radius: R, rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4;
    stands(g, `${w} ${h} ${rings.length} ${c.line}`, p => {
      for (let i = rings.length - 1; i >= 0; i--) { p.fillStyle = c[HUES[i % 5]]; p.strokeStyle = i === rings.length - 1 ? c.line : c.press; p.lineWidth = 2; p.beginPath(); p.arc(x0, y0, rings[i].radius, 0, TAU); p.fill(); p.stroke(); }
      p.strokeStyle = c.press; p.lineWidth = 2; p.beginPath(); p.moveTo(x0 - 7, y0); p.lineTo(x0 + 7, y0); p.moveTo(x0, y0 - 7); p.lineTo(x0, y0 + 7); p.stroke();
    });
    rings.forEach(({ radius: r, dots }, i) => {
      for (const { at, level } of dots) {
        const long = Math.min(0.3, 56 / (TAU * r)), x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r, lit = level > 0.15, s = level > 0.55 ? 9 : lit ? 8 : 6;
        g.strokeStyle = i === rings.length - 1 ? c.line : c.press; g.lineWidth = 7; g.beginPath(); g.arc(x0, y0, r, A(at - long), A(at)); g.stroke();
        // paper round the box, so that it stands clear of its rule in each hue
        g.fillStyle = c.stock; g.fillRect(x - s - 2, y - s - 2, 2 * s + 4, 2 * s + 4);
        g.fillStyle = c.press; g.fillRect(x - s, y - s, 2 * s, 2 * s);
        if (lit) { g.fillStyle = c.stock; g.fillRect(x - s + 2.5, y - s + 2.5, 2 * s - 5, 2 * s - 5); g.fillStyle = c.press; g.fillRect(x - s + 5.5, y - s + 5.5, 2 * s - 11, 2 * s - 11); }
      }
    });
  },
};
