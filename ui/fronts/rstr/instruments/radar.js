// rstr: flat inks and no fade: what gets weaker gets thinner. A hit is a second print: the ring of its disc, a little larger, until the note is over.
const SEED = 3, TAU = Math.PI * 2, INKS = ['disk', 'second', 'type', 'sheet'];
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
/** Chance from a seed, as the app has it: the same seed gives the same poster. data-seed on the part gives another one. */
function deal(part, list) {
  let a = +(part.dataset.seed ?? SEED) >>> 0;
  const next = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(next() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, disc = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
    // full, double, ruled, cut, a hairline: how wide, and what of it is printed
    const own = deal(part, [[8, []], [7, [], 3], [9, [2, 4]], [5, [22, 7]], [1.5, []]]);
    stands(g, `${w} ${h} ${rings.length} ${c.disk} ${part.dataset.seed}`, p => {
      const ring = (r, ink, wide) => { p.strokeStyle = ink; p.lineWidth = wide; p.beginPath(); p.arc(x0, y0, r, 0, TAU); p.stroke(); };
      rings.forEach(({ radius: r }, i) => {
        const [wide, cut, open] = own[i % 5], whole = cut.length && TAU * r / Math.max(1, Math.round(TAU * r / (cut[0] + cut[1]))); // a whole number of pieces goes round
        p.setLineDash(cut.length ? [cut[0], Math.max(0.5, whole - cut[0])] : []); ring(r, c.disk, wide); p.setLineDash([]);
        if (open) ring(r, c.sheet, open);
      });
    });
    for (const { radius: r, dots } of rings) for (const { at, level } of dots) {
      const place = t => [x0 + Math.cos(A(t)) * r, y0 + Math.sin(A(t)) * r], long = Math.min(0.3, 66 / (TAU * r)), [x, y] = place(at);
      // a flat wedge: its two sides meet where it ends
      const from = A(at - long), to = A(at); g.fillStyle = c.sheet; for (const [ink, more] of [[c.sheet, 2], [c.second, 0]]) { g.fillStyle = ink; g.beginPath(); for (let k = 0; k <= 16; k++) { const a = from + (to - from) * k / 16, by = (5.5 + more) * k / 16; g[k ? 'lineTo' : 'moveTo'](x0 + Math.cos(a) * (r + by), y0 + Math.sin(a) * (r + by)); } for (let k = 16; k >= 0; k--) { const a = from + (to - from) * k / 16, by = Math.max(-r, -(5.5 + more) * k / 16); g.lineTo(x0 + Math.cos(a) * (r + by), y0 + Math.sin(a) * (r + by)); } g.fill(); }
      g.fillStyle = c.sheet; g.beginPath(); disc(x, y, 11); g.fill();
      g.fillStyle = c.second; g.beginPath(); disc(x, y, 9); g.fill();
      if (level > 0) { g.strokeStyle = c.sheet; g.lineWidth = 2 + 3 * level; g.beginPath(); disc(x, y, 14); g.stroke(); g.strokeStyle = c.type; g.lineWidth = 0.6 + 2.6 * level; g.beginPath(); disc(x, y, 14); g.stroke(); }
    }
  },
};
