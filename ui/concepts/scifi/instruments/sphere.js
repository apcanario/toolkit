// scifi: a ball of rings, eleven round and nine from pole to pole, and a scale round it.
const TAU = Math.PI * 2, ring = (n, point) => Float32Array.from(Array.from({ length: n + 1 }, (_, i) => point(i / n * TAU)).flat());
const ROUND = [-60, -40, -20, 20, 40, 60].map(d => { const a = d * Math.PI / 180, r = Math.cos(a), y = Math.sin(a); return ring(48, t => [Math.cos(t) * r, y, Math.sin(t) * r]); }), EVEN = ring(60, t => [Math.cos(t), 0, Math.sin(t)]), POLES = Array.from({ length: 6 }, (_, k) => { const a = k / 6 * Math.PI, x = Math.cos(a), z = Math.sin(a); return ring(48, t => [Math.cos(t) * x, Math.sin(t), Math.cos(t) * z]); });
export const look = {
  frame(part, b) {
    const { g, R } = b, [rest, soft, faint, val, hi, words, live, air] = ['--rest', '--soft', '--faint', '--val', '--hi', '--words', '--live', '--air'].map(b.ink);
    if (!rest || !live) return true; // the colours come with the style sheet
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the scale: a flat ring that leans, half of it behind the ball
    const lean = -0.32, wide = R * 1.27, low = wide * 0.27, at = (t, r) => { const x = Math.cos(t) * wide * r, y = Math.sin(t) * low * r; return [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)]; };
    const scale = front => {
      const from = front ? 0 : Math.PI, piece = (r, ink, w) => line(ink, w, 1, () => { for (let i = 0; i <= 40; i++) g[i ? 'lineTo' : 'moveTo'](...at(from + i / 40 * Math.PI, r)); });
      piece(1, soft, 1); piece(1.12, soft, 1); line(front ? rest : soft, front ? 1.3 : 1, 1, () => { for (let i = 0; i < 48; i++) { const t = from + (i + 0.5) / 48 * Math.PI; g.moveTo(...at(t, 1.03)); g.lineTo(...at(t, i % 4 ? 1.07 : 1.1)); } });
    };
    scale(false);
    const glow = g.createRadialGradient(0, 0, R * 0.5, 0, 0, R); glow.addColorStop(0, 'rgba(0,0,0,0)'); glow.addColorStop(1, b.ink('--lit'));
    g.globalAlpha = 1; g.fillStyle = air; g.globalAlpha = 0.55; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = glow; g.fill();
    line(faint, 1, 0.9, () => { for (const r of [...ROUND, EVEN, ...POLES]) b.line(g, r, false); });
    if (b.hush > 0) line(val, 1, 0.3 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(live, 1, 0.3, () => { for (const l of b.links) b.bow(g, l, false); });
    b.dots(g, { front: false, pick: i => b.named[i], shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.5, b.kindOf(i)), paint(g, q, alpha) { g.globalAlpha = Math.min(0.45, alpha * 1.4); g.fillStyle = val; g.fill(); } });
    line(soft, 1, 1, () => { for (const r of [...ROUND, ...POLES]) b.line(g, r, true); }); line(rest, 1.6, 1, () => b.line(g, EVEN, true));
    line(rest, 1.8, 1, () => { for (const from of [0.35, 0.35 + Math.PI]) { g.moveTo(Math.cos(from) * R, Math.sin(from) * R); g.arc(0, 0, R, from, from + 2.45); } }); line(soft, 1, 1, () => { g.moveTo(R + 5, 0); g.arc(0, 0, R + 5, 0, TAU); });
    b.dust(g, { colour: () => val });
    // a quiet arc has the colour of the words, not of the rings of the ball, and it lies on a line of the ground, so it is not one of them
    if (b.hush > 0) { line(air, 2.2, 0.65 * b.hush, () => b.quiet(g, true)); line(words, 1.1, 0.6 * b.hush, () => b.quiet(g, true)); }
    if (b.links.length) { if (b.slow < 2) line(b.ink('--halo'), 6, 0.35, () => { for (const l of b.links) b.bow(g, l, true); }); line(live, 1.6, 1, () => { for (const l of b.links) b.bow(g, l, true); }); }
    const own = i => b.named[i] && i !== b.chosen, sign = (k, more) => (g, x, y, r, i) => b.form(g, i, x, y, r * k + more, b.kindOf(i)), quiet = a => b.dim > 0.4 && a < 0.34 ? 0.3 : 1;
    b.dots(g, { back: false, pick: own, shape: sign(1.7, 3.4), paint(g, q, alpha) { g.globalAlpha = quiet(alpha); g.fillStyle = air; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: sign(1.7, 1.2), paint(g, q, alpha) { g.globalAlpha = quiet(alpha); g.fillStyle = val; g.fill(); } });
    scale(true);
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      for (const r of b.rings) line(live, 1.4, Math.min(1, r.alpha * 1.4), () => { g.moveTo(x + r.r + 9, y); g.arc(x, y, r.r + 9, 0, TAU); });
      g.globalAlpha = 1; g.fillStyle = air; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill(); g.fillStyle = hi; g.beginPath(); b.form(g, b.chosen, x, y, 7, b.kindOf(b.chosen)); g.fill();
      const s = 15 + 8 * (1 - b.dim); for (const [wide, a] of [[18, 0.16], [11, 0.3]]) line(b.ink('--halo'), wide, a, () => { g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); }); line(live, 4, 1, () => { g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); });
    }
    g.globalAlpha = 1;
  },
};
