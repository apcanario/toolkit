// tube: rings, points with a tail, and the beam that goes round.
const TAU = Math.PI * 2, INKS = ['beam', 'far', 'deep', 'back', 'hot', 'signal', 'lit', 'glow'], kept = new WeakMap();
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
  c.lip = parseFloat(style.getPropertyValue('--lip')) || 0; // by day a line has a lit lip under it, by night a glow round it
  return [g, c];
}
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
    const { w, h, radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, at = (t, r) => [x0 + Math.cos(A(t)) * r, y0 + Math.sin(A(t)) * r];
    const style = getComputedStyle(part);
    stands(g, `${w} ${h} ${rings.length} ${marks.length} ${c.beam}`, p => {
      const line = (ink, wide) => { p.strokeStyle = ink; p.lineWidth = wide; if (ink === c.glow && c.lip) { p.save(); p.translate(0, c.lip); p.lineWidth = 2; p.stroke(); p.restore(); } else p.stroke(); };
      const dash = (style.getPropertyValue('--dash').match(/\d+/g) ?? []).map(Number); // by day a line that is far is broken
      for (const [i, { radius: r }] of rings.entries()) { p.setLineDash(i === rings.length - 1 ? [] : dash); p.beginPath(); p.arc(x0, y0, r, 0, TAU); if (i === rings.length - 1) line(c.glow, 8); line(i === rings.length - 1 ? c.beam : c.far, i === rings.length - 1 ? 2 : 1.25); }
      p.beginPath(); for (let k = 0; k < marks.length; k++) { p.moveTo(...at(marks[k].at, R)); p.lineTo(...at(marks[k].at, R * 1.1)); } line(c.far, 1.25);
    });
    if (!still) {
      const t = now / 6000 % 1, light = g.createConicGradient(A(t - .16), x0, y0);
      light.addColorStop(0, clear(g, c.lit)); light.addColorStop(.158, c.lit); light.addColorStop(.16, c.lit); light.addColorStop(.1605, clear(g, c.lit)); light.addColorStop(1, clear(g, c.lit));
      g.fillStyle = light; g.beginPath(); g.arc(x0, y0, R, 0, TAU); g.fill(); g.strokeStyle = c.far; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(...at(t, R)); g.stroke();
    }
    g.strokeStyle = c.beam; g.lineWidth = 2; g.beginPath(); for (const { at: t, on } of marks) if (on) { g.moveTo(...at(t, R * .06)); g.lineTo(...at(t, R * 1.1)); } g.stroke();
    g.fillStyle = c.hot; g.beginPath(); g.arc(x0, y0, 3, 0, TAU); g.fill();
    for (const { radius: r, dots } of rings) for (const { at: t, level } of dots) {
      const long = Math.min(.36, 90 / (TAU * r)), [x, y] = at(t, r), tail = g.createConicGradient(A(t - long), x0, y0);
      tail.addColorStop(0, clear(g, c.beam)); tail.addColorStop(long * .96, c.beam); tail.addColorStop(1, c.beam);
      g.strokeStyle = tail; g.lineWidth = 4; g.beginPath(); g.arc(x0, y0, r, A(t - long + .004), A(t)); g.stroke(); // the two ends of a round gradient meet at its beginning
      g.fillStyle = c.glow; g.beginPath(); g.arc(x, y + c.lip, c.lip ? 8.5 : 11, 0, TAU); g.fill(); g.fillStyle = c.back; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.fillStyle = c.hot; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill();
      if (level) { g.globalAlpha = Math.min(1, level * 1.6); g.strokeStyle = c.signal; g.lineWidth = 2.25; g.beginPath(); g.arc(x, y, still ? 12 : 11 + 7 * (1 - level), 0, TAU); g.stroke(); g.globalAlpha = 1; }
    }
  },
};
