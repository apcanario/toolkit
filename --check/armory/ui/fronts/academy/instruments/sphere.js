// academy: a globe with a land for each group. The coast of a land and its lines of height are worked out one time; the ring and the foot stand.
const TAU = Math.PI * 2, STEPS = [1, 0.8, 0.6, 0.4, 0.2], WIDE = 0.86, lands = new Map();
const line = (n, f) => Float32Array.from({ length: 3 * (n + 1) }, (_, i) => f((i / 3 | 0) / n * TAU)[i % 3]);
const NET = [...[-60, -30, 0, 30, 60].map(d => { const y = Math.sin(d / 360 * TAU), r = Math.cos(d / 360 * TAU); return line(48, t => [Math.cos(t) * r, y, Math.sin(t) * r]); }), ...[0, 30, 60, 90, 120, 150].map(d => { const a = d / 360 * TAU; return line(48, t => [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]); })];
// how far the coast is from the core, by the way one looks: no two lands have one form
const coast = (i, t) => 1 + 0.17 * Math.sin(2 * t + i * 1.7) + 0.1 * Math.sin(3 * t + i * 4.1) + 0.06 * Math.sin(5 * t + i * 2.3) + 0.03 * Math.sin(9 * t + i);
function globe(b) {
  const G = b.groups.length;
  if (lands.has(G)) return lands.get(G);
  const wide = WIDE * Math.min(1, Math.sqrt(5 / G)), core = b.groups.map((_, i) => { const y = 1 - 2 * (i + 0.5) / G, r = Math.sqrt(1 - y * y), t = i * 2.39996, m = [Math.cos(t) * r, y, Math.sin(t) * r], l = Math.hypot(m[0], m[2]) || 1, u = [m[2] / l, 0, -m[0] / l], v = [m[1] * u[2], m[2] * u[0] - m[0] * u[2], -m[1] * u[0]]; return { m, u, v }; });
  const heights = core.map(({ m, u, v }, i) => STEPS.map(s => line(56, t => { const a = wide * s * coast(i, t) * (1 + (1 - s) * 0.1 * Math.sin(t * 2 + i)), c = Math.cos(a), w = Math.sin(a), p = Math.cos(t) * w, q = Math.sin(t) * w; return m.map((n, k) => n * c + u[k] * p + v[k] * q); })));
  // the tint of a place: the number of the land, and how high it is there
  const tint = ((x, y, z) => { let best = 0; core.forEach(({ m, u, v }, i) => { const d = Math.acos(Math.min(1, x * m[0] + y * m[1] + z * m[2])); if (d > wide * 1.4) return; const t = Math.atan2(x * v[0] + y * v[1] + z * v[2], x * u[0] + y * u[1] + z * u[2]), h = 1 - d / (wide * coast(i, t)); if (h > 0 && h * 8 > best % 8) best = (i + 1) * 8 + Math.min(4, h * 5 | 0); }); return best; });
  lands.set(G, { heights, tint });
  return lands.get(G);
}
export const look = {
  frame(part, b) {
    const { g, R } = b, fg = b.ink('--fg'), card = b.ink('--card'), brass = b.ink('--brass');
    if (!fg || !brass) return true; // the colours come with the style sheet
    const { heights, tint } = globe(b), { list, at } = b.map(`academy ${b.groups.length}`, 150, tint, Uint16Array), sea = b.rgb('--sea'), stroke = (colour, width, alpha, draw) => { g.strokeStyle = colour; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the foot, and the half ring that holds the globe at both ends of its axis
    const lean = 0.41, r = R * 1.075, foot = Math.min(b.H / 2 - 6, r + Math.max(10, R * 0.34)), dark = b.ink('--brass-dark');
    g.lineCap = 'butt'; g.globalAlpha = 1; g.fillStyle = brass; g.strokeStyle = dark; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-5, r - 2); g.lineTo(-7, foot - 7); g.lineTo(7, foot - 7); g.lineTo(5, r - 2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, foot - 4, R * 0.42, Math.max(4, R * 0.055), 0, 0, TAU); g.fill(); g.stroke();
    // each land in the tints of its colour, five steps
    const inks = b.groups.map((_, q) => { const c = b.rgb(`--r${b.role(q)}`); return STEPS.map((_, s) => { const k = 0.2 + s * 0.12; return sea.map((v, j) => v + (c[j] - v) * k); }); });
    stroke(fg, 1, 0.06 * b.hush, () => b.quiet(g, false));
    b.skin((X, Y, Z, x, y, z) => { const v = list[at(X, Y, Z)], ink = v ? inks[(v >> 3) - 1][v & 7] : sea, l = 0.86 + 0.16 * Math.max(0, -0.4 * x + 0.5 * y + 0.77 * z); return (255 << 24 | Math.min(255, ink[2] * l) << 16 | Math.min(255, ink[1] * l) << 8 | Math.min(255, ink[0] * l)) >>> 0; }, { cell: 1.9 });
    stroke(fg, 0.8, 0.2, () => { for (const l of NET) b.line(g, l, true); });
    heights.forEach((own, q) => { stroke(b.hue(q), 1.6, 0.95, () => b.line(g, own[0], true)); stroke(b.hue(q), 0.9, 0.8, () => { for (const l of own.slice(1)) b.line(g, l, true); }); });
    stroke(dark, 1.4, 1, () => g.arc(0, 0, R, 0, TAU));
    b.dust(g, { colour: () => fg, alpha: a => a * 0.85 });
    stroke(fg, 1, 0.26 * b.hush, () => b.quiet(g, true));
    if (b.links.length) { stroke(card, 3.4, 0.9, () => { for (const l of b.links) b.bow(g, l, true); }); stroke(fg, 1.3, 1, () => { for (const l of b.links) b.bow(g, l, true); }); }
    const diamond = more => (g, x, y, r) => { const s = r * 1.35 + more; g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); }, own = i => b.named[i] && i !== b.chosen, faint = a => b.dim > 0.4 && a < 0.34 ? 0.35 : 1;
    b.dots(g, { back: false, pick: own, shape: diamond(2.2), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = card; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: (g, x, y, r, i) => b.form(g, i, x, y, (r * 1.35 + 0.4 + (b.state[i] ? 1 : 0)) / 1.25, 3), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = b.hue(q); g.fill(); } });
    // the ring goes in front of the edge, from end to end of the axis
    const from = -TAU / 4 + lean, X = Math.cos(from), Y = Math.sin(from);
    stroke(dark, 6.5, 1, () => g.arc(0, 0, r + 2, from - 0.06, from + TAU / 2 + 0.06)); stroke(brass, 4, 1, () => g.arc(0, 0, r + 2, from - 0.05, from + TAU / 2 + 0.05));
    for (const s of [1, -1]) { g.globalAlpha = 1; g.fillStyle = brass; g.strokeStyle = dark; g.lineWidth = 1.2; g.beginPath(); g.arc(X * s * (r + 3), Y * s * (r + 3), 5.5, 0, TAU); g.fill(); g.stroke(); }
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], hue = b.hue(b.group[b.chosen]);
      for (const ring of b.rings) stroke(fg, 1.2, Math.min(1, ring.alpha * 1.4), () => { const s = ring.r + 6; g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); });
      for (const [s, colour] of [[14, card], [11.5, fg], [7, hue]]) { g.globalAlpha = 1; g.fillStyle = colour; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); g.fill(); }
    }
    g.globalAlpha = 1;
  },
};
