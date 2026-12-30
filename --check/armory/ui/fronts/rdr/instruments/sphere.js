// rdr: the ball in the scope. The cage turns, the rim stands; a named point has its tail, a piece of the ring that it goes on.
const TAU = Math.PI * 2, ring = (n, f) => Float32Array.from({ length: 3 * (n + 1) }, (_, i) => f((i / 3 | 0) / n * TAU)[i % 3]);
const CAGE = [...[-60, -30, 0, 30, 60].map(d => { const y = Math.sin(d / 360 * TAU), r = Math.cos(d / 360 * TAU); return ring(48, t => [Math.cos(t) * r, y, Math.sin(t) * r]); }), ...[0, 30, 60, 90, 120, 150].map(d => { const a = d / 360 * TAU; return ring(48, t => [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]); })];
const tails = new WeakMap(), LONG = 0.62, BITS = 5;
/** The tail of a point: from where it is, back along its ring, in pieces that get thin. */
function tailOf(b, i, at) { let own = tails.get(b); if (!own) tails.set(b, own = []); return own[i] ??= Array.from({ length: BITS }, (_, k) => { const [x, y, z] = at, from = Math.atan2(z, x), r = Math.hypot(x, z); return Float32Array.from({ length: 9 }, (_, j) => { const t = from + LONG * (k + (j / 3 | 0) / 2) / BITS; return [Math.cos(t) * r, y, Math.sin(t) * r][j % 3]; }); }); }
export const look = {
  frame(part, b) {
    const { g, R } = b, tx = b.ink('--tx'), bg = b.ink('--bg');
    if (!tx) return true; // the colours come with the style sheet
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the furniture: the rim, its ticks, and the line of the hour. It stands
    line(b.ink('--range'), 1, 1, () => { g.arc(0, 0, R * 1.05, 0, TAU); });
    line(b.ink('--tick'), 1, 1, () => { for (let q = 0; q < 72; q++) { const a = q / 72 * TAU, r = R * (q % 6 ? 1.075 : 1.11); g.moveTo(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } });
    line(b.ink('--range'), 1, 0.55, () => { for (const l of CAGE) b.line(g, l, false); });
    line(tx, 1, 0.08 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(tx, 1, 0.2, () => { for (const l of b.links) b.bow(g, l, false); });
    const square = k => (g, x, y, r) => { const s = r * k; g.rect(x - s, y - s, 2 * s, 2 * s); };
    b.dots(g, { front: false, pick: i => b.named[i], shape: square(0.9), paint(g, q, alpha) { g.globalAlpha = Math.min(1, alpha * 1.5); g.fillStyle = tx; g.fill(); } });
    line(b.ink('--trigger'), 1, 1, () => { for (const l of CAGE) b.line(g, l, true); });
    line(tx, 1.6, 0.9, () => g.arc(0, 0, R, 0, TAU)); // the edge of the ball itself
    line(b.ink('--trigger'), 1, 0.9, () => { g.moveTo(0, -R * 1.11); g.lineTo(0, -R * 0.97); g.moveTo(0, R * 1.11); g.lineTo(0, R * 0.97); g.moveTo(-R * 1.11, 0); g.lineTo(-R * 0.97, 0); g.moveTo(R * 1.11, 0); g.lineTo(R * 0.97, 0); });
    b.dust(g, { sides: 'both', colour: () => tx, alpha: (a, i) => b.z[i] < 0 ? Math.min(1, a * 1.5) : a * 0.8 });
    line(tx, 1, 0.3 * b.hush, () => b.quiet(g, true));
    // the tails, a piece of all of one group at a time
    const G = b.groups.length, own = Array.from({ length: G }, () => []);
    for (let j = b.first; j < b.count; j++) { const i = b.order[j]; if (b.named[i] && b.r[i] > 1.2 && b.alpha[i] > 0.12) own[b.group[i]].push(i); }
    g.lineCap = 'round';
    for (let q = 0; q < G; q++) for (let k = BITS - 1; k >= 0; k--) if (own[q].length) line(b.hue(q), 2.6 - k * 0.4, 0.85 - k * 0.16, () => { for (const i of own[q]) b.line(g, tailOf(b, i, b.placeOf(i))[k], true); });
    for (const front of [0, 1]) if (b.links.length && front) for (let q = 0; q < G; q++) { const some = b.links.filter(l => l.group === q); if (some.length) line(b.hue(q), 1.1, 0.9, () => { for (const l of some) b.bow(g, l, true); }); }
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.15 + (b.state[i] ? 1.4 : 0)), paint(g, q, alpha) { g.globalAlpha = Math.min(1, alpha * 1.2); g.fillStyle = b.hue(q); g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], hue = b.hue(b.group[b.chosen]);
      g.globalAlpha = 1; g.fillStyle = bg; g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill();
      line(hue, 2, 1, () => g.arc(x, y, 11, 0, TAU)); g.fillStyle = tx; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill();
      for (const r of b.rings) line(hue, 1.2, Math.min(1, r.alpha * 1.4), () => { for (let s = 0; s <= 60; s++) { const t = s / 60 * TAU, l = r.r + 6 + 1.6 * Math.sin(6 * t); g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); } });
    }
    g.globalAlpha = 1;
  },
};
