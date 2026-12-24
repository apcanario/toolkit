// scifi: rings, beams and the lock. A hit: the brackets close on the diamond, stand, and fade with the note.
const TAU = Math.PI * 2, INKS = ['beam', 'trace', 'glass', 'words', 'signal', 'faint', 'breath', 'air'];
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
    const { w, h, radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, at = (t, r) => [x0 + Math.cos(A(t)) * r, y0 + Math.sin(A(t)) * r], diamond = (x, y, d) => { g.beginPath(); g.moveTo(x, y - d); g.lineTo(x + d, y); g.lineTo(x, y + d); g.lineTo(x - d, y); g.closePath(); };
    stands(g, `${w} ${h} ${rings.length} ${c.beam}`, p => {
      p.fillStyle = c.glass; p.beginPath(); p.arc(x0, y0, R, 0, TAU); p.fill();
      p.strokeStyle = c.trace; for (const { radius: r } of rings) { p.beginPath(); p.arc(x0, y0, r, 0, TAU); p.stroke(); }
      p.strokeStyle = c.beam; for (let k = 0; k < 120; k++) { p.globalAlpha = k % 5 ? 0.5 : 1; p.beginPath(); p.moveTo(...at(k / 120, R * 1.035)); p.lineTo(...at(k / 120, R * (k % 5 ? 1.055 : 1.075))); p.stroke(); }
    });
    if (!still) { const t = now / 6000 % 1, a = A(t), cone = g.createConicGradient(a - 1.1, x0, y0); for (const [stop, ink] of [[0, 'transparent'], [0.175, c.breath], [0.1755, 'transparent'], [1, 'transparent']]) cone.addColorStop(stop, ink); g.fillStyle = cone; g.beginPath(); g.arc(x0, y0, R, 0, TAU); g.fill(); g.strokeStyle = c.trace; g.beginPath(); g.moveTo(x0, y0); g.lineTo(...at(t, R)); g.stroke(); }
    g.strokeStyle = c.beam; g.lineWidth = 1.5; for (const { at: t, on } of marks) if (on) { g.beginPath(); g.moveTo(...at(t, R * 0.07)); g.lineTo(...at(t, R * 1.1)); g.stroke(); }
    diamond(x0, y0, 4); g.strokeStyle = c.words; g.stroke();
    for (const { radius: r, dots } of rings) for (const { at: t, level } of dots) {
      const long = Math.min(0.36, 86 / (TAU * r)), [x, y] = at(t, r), light = g.createConicGradient(A(t - long), x0, y0);
      light.addColorStop(0, clear(g, c.beam)); light.addColorStop(long * 0.96, c.beam); light.addColorStop(1, c.beam);
      g.strokeStyle = light; g.lineWidth = 3.5; g.beginPath(); g.arc(x0, y0, r, A(t - long + 0.004), A(t)); g.stroke(); // the two ends of a round gradient meet at its beginning
      diamond(x, y, 9); g.fillStyle = level ? c.words : c.air; g.fill(); g.strokeStyle = c.words; g.lineWidth = 1.8; g.stroke();
      if (level) {
        const near = r < R * 0.5 ? 12 : 14, off = still ? near : near + 8 * Math.max(0, (level - 0.85) / 0.15), arm = 6;
        g.globalAlpha = Math.min(1, level * 1.8); g.strokeStyle = c.signal; g.lineWidth = 2; g.beginPath();
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + a * off, y + b * (off - arm)); g.lineTo(x + a * off, y + b * off); g.lineTo(x + a * (off - arm), y + b * off); }
        g.stroke(); g.globalAlpha = 1;
      }
    }
  },
};
