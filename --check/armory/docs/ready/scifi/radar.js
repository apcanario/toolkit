// scifi: rings, a hand and the ring that closes on what sounds.
const TAU = Math.PI * 2, INKS = ['rest', 'soft', 'faint', 'val', 'hi', 'live', 'ember', 'air', 'halo'];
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
/** The same ink with no strength, so that a light goes out in its own tone. */
const clear = (g, ink) => { g.fillStyle = ink; const s = g.fillStyle; return s[0] === '#' ? `${s}00` : s.startsWith('rgba') ? s.replace(/[\d.]+\)$/, '0)') : s.replace(/( \/ [\d.]+)?\)$/, ' / 0)'); };
export const look = {
  frame(part, view, still, now) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, at = (t, r) => [x0 + Math.cos(A(t)) * r, y0 + Math.sin(A(t)) * r], round = (p, r, from = 0, to = 1) => { p.beginPath(); p.arc(x0, y0, r, A(from), A(to)); p.stroke(); };
    stands(g, `${w} ${h} ${rings.length} ${c.rest} ${c.air}`, p => {
      p.strokeStyle = c.soft; for (const { radius: r } of rings) { round(p, r); }
      const tick = (each, from, to, ink, wide) => { p.strokeStyle = ink; p.lineWidth = wide; p.beginPath(); for (let k = 0; k < 96; k++) if (each(k)) { p.moveTo(...at(k / 96, R * from)); p.lineTo(...at(k / 96, R * to)); } p.stroke(); };
      tick(k => k % 6, 1.045, 1.065, c.soft, 1); tick(k => k % 6 === 0, 1.04, 1.075, c.hi, 1.6);
    });
    // the light of what is on, round the line that is there: wide strokes, and by day they are clear
    const shine = strong => { g.strokeStyle = c.halo; for (const [wide, a] of [[16, 0.14], [11, 0.22], [7, 0.34]]) { g.lineWidth = wide; g.globalAlpha = a * strong; g.stroke(); } g.globalAlpha = strong; };
    if (!still) { // the hand of the clock, and the light that it leaves
      const t = now / 6000 % 1, a = A(t), cone = g.createConicGradient(a - 1.1, x0, y0); for (const [stop, ink] of [[0, clear(g, c.live)], [0.175, c.ember], [0.1755, clear(g, c.live)], [1, clear(g, c.live)]]) cone.addColorStop(stop, ink);
      g.fillStyle = cone; g.beginPath(); g.arc(x0, y0, R, 0, TAU); g.fill(); g.strokeStyle = c.live; g.lineWidth = 2; g.beginPath(); g.moveTo(...at(t, R * 0.07)); g.lineTo(...at(t, R * 1.03)); g.stroke(); shine(1);
    }
    g.setLineDash([3, 4]); g.strokeStyle = c.hi; g.lineWidth = 1.6; for (const { at: t, on } of marks) if (on) { g.beginPath(); g.moveTo(...at(t, R * 0.09)); g.lineTo(...at(t, R * 1.1)); g.stroke(); } g.setLineDash([]);
    g.strokeStyle = c.rest; g.lineWidth = 1.5; g.beginPath(); g.arc(x0, y0, R * 0.06, 0, TAU); g.stroke();
    for (const { radius: r, dots } of rings) for (const { at: t, level } of dots) {
      const long = Math.min(0.36, 86 / (TAU * r)), [x, y] = at(t, r), light = g.createConicGradient(A(t - long), x0, y0);
      light.addColorStop(0, clear(g, c.val)); light.addColorStop(long * 0.96, c.val); light.addColorStop(1, c.val);
      g.setLineDash([4, 1.8]); g.strokeStyle = light; g.lineWidth = 6; round(g, r, t - long + 0.004, t - 13 / (TAU * r)); g.setLineDash([]); // the two ends of a round gradient meet at its beginning
      g.fillStyle = c.air; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill(); g.fillStyle = c.hi; g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill();
      if (level) {
        const off = still ? 9.5 : 9.5 + 7 * Math.max(0, (level - 0.85) / 0.15);
        g.globalAlpha = Math.min(1, level * 1.8); g.beginPath(); g.arc(x, y, off, 0, TAU); shine(g.globalAlpha); g.strokeStyle = c.live; g.lineWidth = 3.5; g.stroke(); g.globalAlpha = 1;
      } else { g.strokeStyle = c.hi; g.lineWidth = 1.8; for (const from of [0.4, 0.4 + Math.PI]) { g.beginPath(); g.arc(x, y, 9.5, A(t) + from, A(t) + from + 2.3); g.stroke(); } }
    }
  },
};
