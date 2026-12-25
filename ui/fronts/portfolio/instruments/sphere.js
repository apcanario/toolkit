// portfolio: a planet of contour lines. The land is worked out one time: a height for each place, and from it the lines, joined from piece to piece.
const TAU = Math.PI * 2, CELLS = 22, LEVELS = [0.12, 0.2, 0.28, 0.36, 0.44, 0.52, 0.6, 0.68, 0.76, 0.84, 0.92];
function* land(b) {
  const G = b.groups.length;
  const mid = b.groups.map((_, i) => { const y = 1 - 2 * (i + 0.5) / G, r = Math.sqrt(1 - y * y), t = i * 2.39996; return [Math.cos(t) * r, y, Math.sin(t) * r]; });
  // two hills beside each large one, so that no hill is a round one
  const hills = mid.flatMap(([x, y, z], i) => [[x, y, z, 0.86, 7], [x + 0.42 * Math.sin(i * 5 + 1), y + 0.4 * Math.cos(i * 3), z + 0.42 * Math.sin(i * 7 + 2), 0.5, 16], [x - 0.5 * Math.cos(i * 4 + 1), y - 0.36 * Math.sin(i * 6 + 2), z + 0.4 * Math.cos(i * 9), 0.36, 22]]).map(([x, y, z, h, k]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, h, k]; });
  const height = (x, y, z) => { let h = 0.08 + 0.035 * Math.sin(5 * x + 3 * y) + 0.035 * Math.sin(6 * z - 4 * y + 1) + 0.02 * Math.sin(11 * x - 9 * z); for (const [a, c, d, t, k] of hills) h += t * Math.exp(-k * (1 - a * x - c * y - d * z)); return h; };
  // the ball as a cube with six sides, each a net of squares; a line crosses a square where the height does
  const lines = LEVELS.map(() => new Map()), place = (f, u, v) => { const a = Math.tan((u / CELLS - 0.5) * TAU / 4), c = Math.tan((v / CELLS - 0.5) * TAU / 4), p = [[1, a, c], [-1, a, c], [a, 1, c], [a, -1, c], [a, c, 1], [a, c, -1]][f], l = Math.hypot(...p); return p.map(n => n / l); };
  for (let f = 0; f < 6; f++) {
    const at = Array.from({ length: (CELLS + 1) ** 2 }, (_, i) => { const p = place(f, i % (CELLS + 1), i / (CELLS + 1) | 0); return [...p, height(...p)]; });
    for (let j = 0; j < CELLS; j++) { yield; for (let i = 0; i < CELLS; i++) {
      const k = j * (CELLS + 1) + i, c = [at[k], at[k + 1], at[k + CELLS + 2], at[k + CELLS + 1]];
      LEVELS.forEach((h, n) => {
        const cut = [];
        for (let e = 0; e < 4; e++) { const p = c[e], q = c[(e + 1) % 4]; if (p[3] > h !== q[3] > h) { const t = (h - p[3]) / (q[3] - p[3]), r = [0, 1, 2].map(d => p[d] + (q[d] - p[d]) * t), l = Math.hypot(...r); cut.push(r.map(d => d / l)); } }
        for (let e = 0; e + 1 < cut.length; e += 2) for (const [p, q] of [[cut[e], cut[e + 1]], [cut[e + 1], cut[e]]]) { const key = p.map(d => Math.round(d * 4000)).join(); (lines[n].get(key) ?? lines[n].set(key, []).get(key)).push([p, q, q.map(d => Math.round(d * 4000)).join()]); }
      });
    } }
  }
  const joined = [];
  for (const ends of lines) { yield; joined.push((() => { const all = [], used = new Set(); for (const start of ends.keys()) { if (used.has(start)) continue; let key = start; const run = [...ends.get(start)[0][0]]; used.add(start); for (;;) { const next = ends.get(key)?.find(s => !used.has(s[2])); if (!next) break; run.push(...next[1]); used.add(next[2]); key = next[2]; } if (ends.get(key)?.some(s => s[2] === start) && run.length > 9) run.push(run[0], run[1], run[2]); if (run.length > 9) all.push(Float32Array.from(run)); } return all; })()); }
  return joined;
}
export const look = {
  frame(part, b) {
    const { g, R } = b, ink = b.ink('--ink'), ground = b.ink('--ground'), orange = b.ink('--orange'), edge = b.ink('--on-orange');
    if (!ink || !orange) return true; // the colours come with the style sheet
    const stroke = (colour, width, alpha, draw) => { g.strokeStyle = colour; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    g.lineJoin = 'round';
    const lines = b.make(`portfolio ${b.groups.length}`, () => land(b)) ?? [];
    lines.forEach((own, n) => { if (n % 4 !== 1) stroke(ink, 0.9, 0.5, () => { for (const l of own) b.line(g, l, true); }); });
    lines.forEach((own, n) => { if (n % 4 === 1) stroke(ink, 2, 0.95, () => { for (const l of own) b.line(g, l, true); }); });
    stroke(ink, 1.2, 0.1 * b.hush, () => b.quiet(g, false));
    stroke(ink, 3, 1, () => g.arc(0, 0, R, 0, TAU));
    b.dust(g, { colour: () => ink, size: 1.15, alpha: a => a * 0.9 });
    stroke(ink, 1.3, 0.3 * b.hush, () => b.quiet(g, true));
    if (b.links.length) { stroke(edge, 5, 1, () => { for (const l of b.links) b.bow(g, l, true); }); stroke(orange, 2.6, 1, () => { for (const l of b.links) b.bow(g, l, true); }); }
    const own = i => b.named[i] && i !== b.chosen, sign = (k, more) => (g, x, y, r, i) => b.sign(g, b.group[i], x, y, r * k + more), faint = a => b.dim > 0.4 && a < 0.34;
    b.dots(g, { back: false, pick: own, shape: sign(1.6, 3.4), paint(g, q, alpha) { g.globalAlpha = faint(alpha) ? 0.5 : 1; g.fillStyle = ground; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.6 + 1 + (b.state[i] ? 0.8 : 0), b.kindOf(i)), paint(g, q, alpha) { g.globalAlpha = faint(alpha) ? 0.3 : 1; g.fillStyle = ink; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.lineCap = 'butt'; for (const r of b.rings) stroke(orange, 2, Math.min(1, r.alpha * 1.5), () => { for (let s = 0; s <= 40; s++) { const t = s / 40 * TAU, l = (r.r + 9) * (1 + 0.05 * Math.sin(2 * t + 1) + 0.03 * Math.sin(3 * t)); g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); } });
      // the sign of its group, larger and in the one colour: a cross would say that it is of the group with the cross
      g.lineCap = 'butt'; g.globalAlpha = 1; for (const [colour, r] of [[edge, 13.5], [orange, 10.5]]) { g.fillStyle = colour; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, r); g.fill(); }
    }
    g.globalAlpha = 1;
  },
};
