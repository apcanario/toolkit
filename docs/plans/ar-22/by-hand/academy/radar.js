// academy: contour lines, points and ticks. Two slow waves go round each line, and a point stands on the line where it is.
const TAU = Math.PI * 2, TONES = ['red', 'gold', 'teal', 'blue', 'purple', 'orange'], INKS = [...TONES, 'fg', 'card', 'muted', 'dim', 'line-2'];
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
  frame(part, view, still) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4;
    const far = (r, a) => r * (1 + 0.022 * Math.sin(3 * a + r / 60) + 0.014 * Math.sin(5 * a - r / 40)), at = (r, a) => [x0 + Math.cos(a) * far(r, a), y0 + Math.sin(a) * far(r, a)];
    const line = (p, r, from = 0, to = TAU) => { const n = Math.max(4, Math.ceil((to - from) / TAU * 96)); p.beginPath(); for (let k = 0; k <= n; k++) p[k ? 'lineTo' : 'moveTo'](...at(r, from + (to - from) * k / n)); }, gap = R / rings.length;
    stands(g, `${w} ${h} ${rings.length} ${c.fg}`, p => {
      p.strokeStyle = c['line-2']; p.lineWidth = 1; p.beginPath(); p.moveTo(x0 - R * 1.1, y0); p.lineTo(x0 + R * 1.1, y0); p.moveTo(x0, y0 - R * 1.1); p.lineTo(x0, y0 + R * 1.1); p.stroke();
      p.strokeStyle = c.muted; for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, long = k % 5 ? 4 : 0; p.beginPath(); p.moveTo(x0 + Math.cos(a) * R * 1.07, y0 + Math.sin(a) * R * 1.07); p.lineTo(x0 + Math.cos(a) * (R * 1.07 + long), y0 + Math.sin(a) * (R * 1.07 + long)); p.stroke(); }
      p.globalAlpha = 0.55; p.strokeStyle = c.dim; p.lineWidth = 0.9; for (const { radius: r } of rings) { line(p, r - gap * 0.5); p.stroke(); }
    });
    g.setLineDash([3, 4]); g.strokeStyle = c.fg; g.lineWidth = 1; for (const { at: turn, on } of marks) if (on) { const a = A(turn); g.beginPath(); g.moveTo(x0 + Math.cos(a) * gap, y0 + Math.sin(a) * gap); g.lineTo(x0 + Math.cos(a) * R * 1.08, y0 + Math.sin(a) * R * 1.08); g.stroke(); } g.setLineDash([]);
    rings.forEach(({ radius: r, dots }, i) => {
      const tone = c[TONES[i % 6]];
      g.strokeStyle = tone; g.lineWidth = 1.8; line(g, r); g.stroke();
      g.lineCap = 'round';
      for (const { at: head, level: own } of dots) {
        const long = Math.min(0.28, 64 / (TAU * r)), M = 10, tip = own ? 12 / (TAU * r) : 0; // the way ends at the small relief
        g.strokeStyle = tone;
        for (let s = 0; s < M; s++) { g.lineWidth = 1.6 + 4.4 * (s + 1) / M; line(g, r, A(head - tip - (long - tip) * (1 - s / M)), A(head - tip - (long - tip) * (1 - (s + 1) / M)) + 0.01); g.stroke(); }
        const [x, y] = at(r, A(head)), d = 8.5;
        // a small relief: the inner line is bold, and the outer one goes out first
        if (own) for (const [n, wide] of [[0, 2.6], [1, 1.1]]) { const out = 11.5 + n * 4 + (still ? 0 : 2.5 * (1 - own)); g.globalAlpha = Math.max(0, Math.min(1, own * (2.4 - 0.6 * n) - 0.15)); g.lineWidth = wide; g.beginPath(); for (let k = 0; k <= 28; k++) { const a = k / 28 * TAU, e = out * (1 + 0.07 * Math.sin(3 * a + n) + 0.04 * Math.sin(2 * a - i)); g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * e, y + Math.sin(a) * e); } g.stroke(); g.globalAlpha = 1; }
        g.fillStyle = tone; g.strokeStyle = c.card; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - d); g.lineTo(x + d, y); g.lineTo(x, y + d); g.lineTo(x - d, y); g.closePath(); g.fill(); g.stroke();
      }
      g.lineCap = 'butt';
    });
    g.fillStyle = c.fg; g.beginPath(); g.arc(x0, y0, 3, 0, TAU); g.fill();
  },
};
