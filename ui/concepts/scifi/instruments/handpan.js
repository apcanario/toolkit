// scifi: the ring, the discs and the lock on a canvas. All of a hit is on its disc and on its arc of the rim.
const TAU = Math.PI * 2, INKS = ['beam', 'trace', 'glass', 'lit', 'signal', 'full'], LIT = 620, LOCK = 420;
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
    g.translate(M, M);
    const arc = (x, y, r, from, to, stroke, wide = 1, alpha = 1) => { g.beginPath(); g.arc(x, y, r, from, to); g.strokeStyle = stroke; g.lineWidth = wide; g.globalAlpha = alpha; g.stroke(); g.globalAlpha = 1; };
    // the furniture: a pool of light, the rings and the ticks of the rim
    const pool = g.createRadialGradient(0, 0, 0, 0, 0, M);
    pool.addColorStop(0, c.lit); pool.addColorStop(1, 'transparent');
    g.fillStyle = pool; g.globalAlpha = 0.7; g.beginPath(); g.arc(0, 0, M, 0, TAU); g.fill(); g.globalAlpha = 1;
    for (const [r, alpha] of [[0.4, 0.6], [0.7, 0.6], [0.93, 1]]) arc(0, 0, M * r, 0, TAU, c.trace, 1, alpha);
    g.strokeStyle = c.trace; g.lineWidth = 1; g.beginPath();
    for (let i = 0; i < 96; i++) { const a = i / 96 * TAU, out = M * (i % 12 ? 0.955 : 0.985); g.moveTo(Math.cos(a) * M * 0.93, Math.sin(a) * M * 0.93); g.lineTo(Math.cos(a) * out, Math.sin(a) * out); }
    g.stroke();
    // many at once: the lock is on the last one
    const last = Math.max(...fields.map(f => f.note && f.level ? f.note.time : 0)), half = TAU / Math.max(1, fields.length - 1) / 2 - 0.05;
    for (const f of fields) {
      const b = f.el.getBoundingClientRect(), x = b.x + b.width / 2 - box.x - M, y = b.y + b.height / 2 - box.y - M, r = b.width / 2 - 1.5, mid = f.el.hasAttribute('data-centre'), a = Math.atan2(y, x);
      const age = f.note && f.level ? Math.max(0, now - f.note.time) : 1e9, v = Math.max(0, 1 - age / LIT) * (f.note ? 0.45 + 0.55 * f.note.strength : 0), app = f.note?.by === 'app';
      const disc = (fill, alpha) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.globalAlpha = alpha; g.fillStyle = fill; g.fill(); g.globalAlpha = 1; };
      disc(c.glass, 1);
      if (v && !app) { disc(c.full, v); disc(c.lit, v); }
      arc(x, y, r, 0, TAU, v || f.down ? c.beam : c.trace, 1.25 + v);
      // each disc has a bold piece of edge on the side of the rim, and the rim has its arc
      if (mid) { for (let q = 0; q < 4; q++) arc(x, y, r, q * TAU / 4 + 0.35, (q + 1) * TAU / 4 - 0.35, c.beam, 2.25); } else { arc(x, y, r, a - 0.8, a + 0.8, c.beam, 2.25); arc(0, 0, M * 0.93, a - half, a + half, c.beam, 1.5 + v, 0.55 + 0.45 * v); }
      if (f.down) arc(x, y, r - 4, 0, TAU, c.beam, 2);
      if (age > LOCK || app || f.note.time < last - 60) continue;
      const off = still ? 1 : 1 + 3 * Math.max(0, 1 - age / 110) ** 2, side = r + off, m = side * 0.2, alpha = Math.min(1, 2 * (1 - age / LOCK));
      g.strokeStyle = c.signal; g.lineWidth = 2; g.globalAlpha = alpha; g.beginPath();
      for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const px = x + p * side, py = y + q * side; g.moveTo(px - p * m, py); g.lineTo(px, py); g.lineTo(px, py - q * m); }
      g.stroke(); g.globalAlpha = 1;
    }
  },
};
