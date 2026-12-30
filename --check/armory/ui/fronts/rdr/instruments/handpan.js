// rdr: the radar on a canvas. A place has its own ring, and all of a hit is on that ring.
const TAU = Math.PI * 2, HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], INKS = ['tx', ...HUES, 'mut', 'lattice', 'range', 'tick', 'bg'], TURN = 700;
const ease = x => 1 - (1 - x) ** 2.2;
export const look = {
  frame(part, fields, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = box.width, H = box.height, w = Math.round(W * k), h = Math.round(H * k);
    if (w < 40 || h < 40) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d'), style = getComputedStyle(canvas), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
    if (INKS.some(n => !c[n])) return false; // the colours come with the style sheet: not all there yet
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const M = W / 2;
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); g.globalAlpha = 1; };
    g.translate(M, M);
    // the furniture: the scale of the rim, the spokes, the range rings
    const R = M * 0.955;
    for (let q = 0; q < 64; q++) { const a = q / 64 * TAU, r1 = R + M * (q % 8 ? 0.018 : 0.042); line(c.tick, 1, q % 8 ? 0.6 : 1, () => { g.moveTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); }); }
    line(c.lattice, 1, 1, () => { for (let q = 0; q < 24; q++) { const a = q / 24 * TAU; g.moveTo(Math.cos(a) * M * 0.32, Math.sin(a) * M * 0.32); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } });
    line(c.range, 1, 1, () => g.arc(0, 0, R, 0, TAU));
    g.setLineDash([2, 5]); for (const r of [0.41, 0.7]) line(c.range, 1, 1, () => { g.moveTo(M * r, 0); g.arc(0, 0, M * r, 0, TAU); }); g.setLineDash([]);
    for (const [i, f] of fields.entries()) {
      const b = f.el.getBoundingClientRect(), x = b.x + b.width / 2 - box.x - M, y = b.y + b.height / 2 - box.y - M, r = b.width / 2 - 3, mid = f.el.hasAttribute('data-centre'), hue = c[HUES[i % 6]];
      const age = f.note && f.level ? Math.max(0, now - f.note.time) / TURN : 1, v = age < 1 ? (1 - age) * f.note.strength : 0, app = f.note?.by === 'app', moves = v > 0 && !still && !app;
      g.save(); g.translate(x, y);
      // the place is clear of the furniture, so that its name can be read
      g.fillStyle = c.bg; g.beginPath(); g.arc(0, 0, r + 3, 0, TAU); g.fill();
      const wave = moves ? v * 2.2 : 0;
      line(hue, 1.2 + v * 0.8, 0.75 + v * 0.25, () => { if (!wave) return g.arc(0, 0, r, 0, TAU); for (let q = 0; q <= 72; q++) { const t = q / 72 * TAU, at = r + wave * Math.sin(6 * t + now / 90); g.lineTo(Math.cos(t) * at, Math.sin(t) * at); } });
      if (f.down) line(c.tx, 1, 1, () => g.arc(0, 0, r - 4, 0, TAU));
      if (mid && moves) line(c.tx, 1.2, (1 - age) * 0.8, () => g.arc(0, 0, r * (0.62 + 0.38 * ease(age)), 0, TAU));
      // the dot waits at the side of the rim
      const home = mid ? -TAU / 4 : Math.atan2(y, x), head = home + (moves ? ease(age) * TAU : 0), long = moves ? 0.9 * v + 0.15 : 0.35;
      for (let s = 0; s < 14; s++) { const k = (s + 1) / 14; line(hue, (1.5 + 2.2 * v) * (0.4 + 0.6 * k), k * k, () => g.arc(0, 0, r, head - long * (1 - s / 14), head - long * (1 - k) + 0.02)); }
      g.fillStyle = hue; g.beginPath(); g.arc(Math.cos(head) * r, Math.sin(head) * r, Math.min(mid ? 4.5 : 3.8, r * 0.13) + 1.2 * v + (v && !moves ? 1.6 : 0), 0, TAU); g.fill();
      g.restore();
    }
  },
};
