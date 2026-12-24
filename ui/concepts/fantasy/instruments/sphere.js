// fantasy: a carved ball. The carving is a height for each place, worked out one time, and kept as the way that the stone looks there; each frame only puts the light on it.
const TAU = Math.PI * 2, WIDE = 0.19, AXES = [[0.28, 0.93, 0.24], [0.9, -0.33, 0.28], [-0.34, -0.16, 0.93]].map(v => { const l = Math.hypot(...v); return v.map(c => c / l); });
const dot = (a, x, y, z) => a[0] * x + a[1] * y + a[2] * z;
/** How high the stone is at a place, 0 to 1. */
function height(x, y, z) {
  const d = AXES.map(a => dot(a, x, y, z));
  let top = 0;
  for (let k = 0; k < 3; k++) {
    const e = Math.abs(d[k]) / WIDE; if (e >= 1) continue;
    const i = (k + 1) % 3, j = (k + 2) % 3, along = Math.atan2(d[j], d[i]);
    // it goes under the next rope at one end of an axis, and over it at the other
    const under = Math.abs(d[i]) < WIDE * 1.7 && d[j] > 0 || Math.abs(d[j]) < WIDE * 1.7 && d[i] < 0;
    const twist = Math.abs(Math.sin(along * 9 + d[k] / WIDE * 1.5)), body = Math.sqrt(1 - e ** 2.6) * (0.3 + 0.7 * Math.sqrt(twist));
    top = Math.max(top, body * (under ? 0.5 : 1));
  }
  if (top) return 0.24 + 0.76 * top;
  // the field between: a ring and a small boss in its middle, and the marks of the chisel
  const s = d.map(v => Math.sign(v) || 1), c = [0, 1, 2].map(n => (s[0] * AXES[0][n] + s[1] * AXES[1][n] + s[2] * AXES[2][n])), l = Math.hypot(...c), a = Math.acos(Math.min(1, dot(c, x, y, z) / l));
  const near = Math.min(...d.map(Math.abs)) / WIDE - 1; // a groove beside the rope
  return 0.3 * Math.min(1, near * 3.2) + 0.4 * Math.exp(-(((a - 0.25) / 0.034) ** 2)) + 0.6 * Math.max(0, 1 - (a / 0.12) ** 2) + 0.02 * Math.sin(41 * x + 13 * y) * Math.sin(37 * z - 11 * y);
}
/** The way the stone looks at a place, and its height, in one number. */
function carve(x, y, z) {
  const e = 0.012, l = Math.hypot(x, z) || 1, u = [z / l, 0, -x / l], v = [y * u[2], z * u[0] - x * u[2], -y * u[0]], h = height(x, y, z), at = w => { const p = [x + w[0] * e, y + w[1] * e, z + w[2] * e], n = Math.hypot(...p); return height(p[0] / n, p[1] / n, p[2] / n); }, a = (at(u) - h) / e * 0.17, b = (at(v) - h) / e * 0.17;
  const n = [x - u[0] * a - v[0] * b, y - v[1] * b, z - u[2] * a - v[2] * b], m = Math.hypot(...n), byte = t => Math.max(0, Math.min(255, Math.round((t / m + 1) * 127.5)));
  return byte(n[0]) << 24 | byte(n[1]) << 16 | byte(n[2]) << 8 | Math.min(255, h * 255);
}
export const look = {
  frame(part, b) {
    const { g, R, m } = b, flame = b.ink('--flame'), heart = b.ink('--heart'), rim = b.ink('--rim'), soot = b.ink('--soot');
    if (!flame || !soot) return true; // the colours come with the style sheet
    const { list, at } = b.map('fantasy', 240, carve, Int32Array), lit = b.rgb('--high'), deep = b.rgb('--stone-deep'), black = b.rgb('--soot'), night = part.getRootNode().host?.dataset.mode === 'dark';
    // its shade on the block
    const shade = g.createRadialGradient(R * 0.16, R * 0.2, R * 0.7, R * 0.16, R * 0.2, R * 1.22); shade.addColorStop(0, b.ink('--shade')); shade.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 1; g.fillStyle = shade; g.beginPath(); g.arc(R * 0.16, R * 0.2, R * 1.22, 0, TAU); g.fill();
    const vein = (front, w, colour, alpha) => { g.strokeStyle = colour; g.lineWidth = w; g.globalAlpha = alpha * b.hush; g.beginPath(); b.quiet(g, front); g.stroke(); g.globalAlpha = 1; };
    vein(false, 1, b.ink('--scribe'), 0.18);
    // the light, seen from the ball: it stands still, and the ball turns under it
    const L = [-0.52, 0.6, 0.61], l0 = (m[0] * L[0] + m[3] * L[1] + m[6] * L[2]) / 127.5, l1 = (m[1] * L[0] + m[4] * L[1] + m[7] * L[2]) / 127.5, l2 = (m[2] * L[0] + m[5] * L[1] + m[8] * L[2]) / 127.5, less = l0 * 127.5 + l1 * 127.5 + l2 * 127.5;
    b.skin((X, Y, Z, x, y, z) => {
      const v = list[at(X, Y, Z)], h = (v & 255) / 255, d = (v >>> 24) * l0 + (v >>> 16 & 255) * l1 + (v >>> 8 & 255) * l2 - less, k = Math.max(0, d) * (0.62 + 0.38 * Math.min(1, h * 1.8)) * 1.12, dark = (1 - Math.min(1, h * 2.6)) * 0.42 + (d < 0 ? 0.3 : 0) + (1 - z) * (night ? 0.1 : 0.34);
      const f = Math.min(1, dark), t = Math.min(night ? 1.9 : 1.12, k * (night ? 1.9 : 1.02) + (night ? 0.34 : 0.02) + (night && z < 0.34 ? 0.3 : 0));
      return (255 << 24 | Math.min(255, (deep[2] + (lit[2] - deep[2]) * t) * (1 - f) + black[2] * f) << 16 | Math.min(255, (deep[1] + (lit[1] - deep[1]) * t) * (1 - f) + black[1] * f) << 8 | Math.min(255, (deep[0] + (lit[0] - deep[0]) * t) * (1 - f) + black[0] * f)) >>> 0;
    }, { cell: 1.7 });
    const round = (k, dx = 0, dy = 0, more = 0) => (g, x, y, r) => { const s = r * k + more, X = x + dx, Y = y + dy; g.moveTo(X + s, Y); g.arc(X, Y, s, 0, TAU); }, faint = a => b.dim > 0.4 && a < 0.34 ? 0.35 : 1;
    b.dust(g, { colour: () => soot, size: 1.2 });
    // the quiet ones are drawn with the scriber: a dark cut with a line of brass in it
    vein(true, 1, b.ink('--brass'), night ? 0.6 : 0.5);
    if (b.links.length) for (const [w, colour, a] of b.slow > 1 ? [[3.4, rim, 1], [1.4, flame, 1]] : [[7, rim, 0.34], [3.4, rim, 1], [2, flame, 1], [0.8, heart, 1]]) { g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.lineCap = 'round'; g.lineWidth = w; g.globalAlpha = a; g.strokeStyle = colour; g.stroke(); }
    const own = i => b.named[i] && i !== b.chosen;
    b.dots(g, { back: false, pick: own, shape: round(1.6, 1.2, 1.8, 1.6), paint(g, q, alpha) { g.globalAlpha = 0.5 * faint(alpha); g.fillStyle = soot; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: round(1.6, 0, 0, 1.5), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = soot; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.6 + 0.5), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = b.hue(q); g.fill(); } });
    b.dots(g, { back: false, pick: i => own(i) && !b.state[i], shape: (g, x, y, r) => round(0.55, -r * 0.5, -r * 0.55)(g, x, y, r), paint(g, q, alpha) { g.globalAlpha = 0.75 * faint(alpha); g.fillStyle = 'white'; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], glow = g.createRadialGradient(x, y, 0, x, y, 40);
      glow.addColorStop(0, flame); glow.addColorStop(1, 'rgba(242,161,58,0)'); g.globalAlpha = 0.6; g.fillStyle = glow; g.beginPath(); g.arc(x, y, 40, 0, TAU); g.fill();
      g.lineWidth = 2; g.strokeStyle = heart; for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.3); g.beginPath(); g.arc(x, y, r.r + 9, 0, TAU); g.stroke(); }
      const eye = g.createRadialGradient(x, y + 3, 0, x, y, 12); eye.addColorStop(0, 'white'); eye.addColorStop(0.35, heart); eye.addColorStop(0.75, flame); eye.addColorStop(1, rim);
      g.globalAlpha = 1; g.fillStyle = soot; g.beginPath(); g.arc(x, y, 13.5, 0, TAU); g.fill(); g.fillStyle = eye; g.beginPath(); g.arc(x, y, 11.5, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  },
};
