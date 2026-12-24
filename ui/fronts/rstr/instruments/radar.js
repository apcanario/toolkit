// rstr: flat inks and no fade: what gets weaker gets thinner. A hit is a second print: the ring of its disc, a little larger, until the note is over.
const TAU = Math.PI * 2, INKS = ['disk', 'second', 'type', 'sheet'];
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
  if (one?.key !== key) { one = { key, on: Object.assign(document.createElement('canvas'), { width: g.canvas.width, height: g.canvas.height }) }; const p = one.on.getContext('2d'); p.setTransform(g.getTransform()); paint(p); kept.set(g, one); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(one.on, 0, 0); g.restore();
}
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, disc = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }, heavy = i => Math.max(1.5, 13 - 11.5 * i / Math.max(1, rings.length - 1));
    stands(g, `${w} ${h} ${rings.length} ${c.disk}`, p => { rings.forEach(({ radius: r }, i) => { p.strokeStyle = c.disk; p.lineWidth = heavy(i); p.beginPath(); p.arc(x0, y0, r, 0, TAU); p.stroke(); }); });
    for (const { radius: r, dots } of rings) for (const { at, level } of dots) {
      const place = t => [x0 + Math.cos(A(t)) * r, y0 + Math.sin(A(t)) * r], step = 8.5 / (TAU * r), many = Math.min(9, Math.floor(0.42 / step)), [x, y] = place(at);
      // the halftone has paper round it, so that it is read on a heavy ring too
      for (const [ink, more] of [[c.sheet, 1.4], [c.second, 0]]) { g.fillStyle = ink; g.beginPath(); for (let n = 1; n <= many; n++) disc(...place(at - (n + 0.6) * step), 4.6 * (1 - n / (many + 1)) ** 0.8 + more); g.fill(); }
      g.fillStyle = c.sheet; g.beginPath(); disc(x, y, 11); g.fill();
      g.fillStyle = c.second; g.beginPath(); disc(x, y, 9); g.fill();
      if (level > 0) { g.strokeStyle = c.sheet; g.lineWidth = 2 + 5 * level; g.beginPath(); disc(x, y, 15); g.stroke(); g.strokeStyle = c.type; g.lineWidth = 0.6 + 4 * level; g.beginPath(); disc(x, y, 15); g.stroke(); }
    }
  },
};
