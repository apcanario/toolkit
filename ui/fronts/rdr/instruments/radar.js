// rdr: the radar of the app, line for line (screen.js:100-135). Without its data of the chord: no cloud moves, and no ring bends. The rings breathe with a hit.
const TAU = Math.PI * 2, HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], INKS = [...HUES, 'net', 'tick', 'rim', 'cross', 'round', 'spoke', 'beam', 'glow-of', 'on-line', 'on', 'off'];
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
  frame(part, view, still, now) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, side, radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, tt = still ? 0 : now / 1000 * 0.7;
    const line = (p, ink, ...points) => { p.strokeStyle = ink; p.beginPath(); for (let i = 0; i < points.length; i += 2) { p.moveTo(...points[i]); p.lineTo(...points[i + 1]); } p.stroke(); }, at = (a, r) => [x0 + Math.cos(a) * r, y0 + Math.sin(a) * r], ring = (p, r, ink) => { p.strokeStyle = ink; p.beginPath(); p.arc(x0, y0, r, 0, TAU); p.stroke(); };
    stands(g, `${w} ${h} ${c.net}${c.rim}`, p => {
      const st = side / 16, net = [];
      for (let x = (w / 2) % st; x < w; x += st) net.push([Math.round(x) + 0.5, 0], [Math.round(x) + 0.5, h]);
      for (let y = (h / 2) % st; y < h; y += st) net.push([0, Math.round(y) + 0.5], [w, Math.round(y) + 0.5]);
      line(p, c.net, ...net);
      for (let k = 0; k < 64; k++) { const a = A(k / 64), r = R + side * 0.022; line(p, k % 8 ? c.rim : c.tick, at(a, r), at(a, r + side * (k % 8 ? 0.008 : 0.02))); }
      line(p, c.cross, [x0 - R, y0], [x0 + R, y0], [x0, y0 - R], [x0, y0 + R]);
      p.setLineDash([2, 5]); for (let q = 1; q < 8; q += 2) ring(p, R * q / 8, c.round); p.setLineDash([]);
      line(p, c.spoke, ...Array.from({ length: 24 }, (_, q) => [at(q / 24 * TAU, R * 0.06), at(q / 24 * TAU, R)]).flat());
    });
    // the sweep goes round in two seconds
    if (!still) {
      const a = A(now / 2000 % 1), cone = g.createConicGradient(a - 0.7, x0, y0);
      for (const [stop, ink] of [[0, 'transparent'], [0.11, c['glow-of']], [0.112, 'transparent'], [1, 'transparent']]) cone.addColorStop(stop, ink);
      g.fillStyle = cone; g.beginPath(); g.arc(x0, y0, R, 0, TAU); g.fill();
      line(g, c.beam, [x0, y0], at(a, R));
    }
    for (const { at: turn, on } of marks) {
      const a = A(turn), [x, y] = at(a, R + side * 0.065), s = on ? 9 : 7;
      if (on) { line(g, c['on-line'], [x0, y0], at(a, R + side * 0.022)); g.fillStyle = c.on; g.fillRect(x - s / 2, y - s / 2, s, s); } else { g.strokeStyle = c.off; g.strokeRect(Math.round(x - s / 2) + 0.5, Math.round(y - s / 2) + 0.5, s, s); }
    }
    rings.forEach(({ radius: r, level }, i) => {
      const amp = level * R * 0.018;
      g.strokeStyle = c[HUES[i % 6]]; g.globalAlpha = 0.2 + level * level * 0.5; g.beginPath();
      if (amp && !still) for (let k = 0; k <= 144; k++) { const a = k / 144 * TAU; g[k ? 'lineTo' : 'moveTo'](...at(a, r + amp * Math.sin(6 * a + tt * 1.3 + i * 1.7))); } else g.arc(x0, y0, r, 0, TAU);
      g.stroke();
    });
    g.lineCap = 'round';
    rings.forEach(({ radius: r, dots }, i) => {
      g.strokeStyle = g.fillStyle = c[HUES[i % 6]];
      for (const { at: head, level } of dots) {
        const e = level * level * (3 - 2 * level), long = 0.07 + 0.05 * e, wide = 1.2 + 3.6 * e, M = 20;
        for (let s = 0; s < M; s++) { const f = (s + 1) / M; g.globalAlpha = f * f * (0.45 + 0.5 * e); g.lineWidth = wide * (0.35 + 0.65 * f); g.beginPath(); g.arc(x0, y0, r, A(head - long * (1 - s / M)), A(head - long * (1 - f)) + 0.002); g.stroke(); }
        g.globalAlpha = 1; g.beginPath(); g.arc(...at(A(head), r), 3.5 + level * 2.5, 0, TAU); g.fill();
      }
    });
  },
};
