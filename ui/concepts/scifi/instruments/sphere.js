// scifi: a net of triangles in the form of a ball, made of light. The edges come from a body of twenty sides that is cut two times.
const TAU = Math.PI * 2, NET = (() => {
  const t = (1 + Math.sqrt(5)) / 2, norm = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
  let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const at = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
  for (let n = 0; n < 2; n++) { const mid = new Map(), half = (a, b) => { const key = a < b ? `${a} ${b}` : `${b} ${a}`; if (!mid.has(key)) mid.set(key, at.push(norm(at[a].map((v, k) => v + at[b][k]))) - 1); return mid.get(key); }; faces = faces.flatMap(([a, b, c]) => { const x = half(a, b), y = half(b, c), z = half(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; }); }
  const seen = new Set(), edges = [];
  for (const f of faces) for (let k = 0; k < 3; k++) { const a = f[k], b = f[(k + 1) % 3], key = a < b ? `${a} ${b}` : `${b} ${a}`; if (!seen.has(key)) { seen.add(key); edges.push(Float32Array.from([...at[a], ...at[b]])); } }
  return edges;
})();
export const look = {
  frame(part, b) {
    const { g, R, v } = b, beam = b.ink('--beam'), words = b.ink('--words'), signal = b.ink('--signal'), trace = b.ink('--trace');
    if (!beam || !signal) return true; // the colours come with the style sheet
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the lamp at the foot and its light
    const low = Math.min(b.H / 2 - 10, R * 1.42), wide = R * 0.3; const up = g.createLinearGradient(0, low, 0, R * 0.2); up.addColorStop(0, b.ink('--full')); up.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.8; g.fillStyle = up; g.beginPath(); g.moveTo(-wide, low); g.lineTo(-R * 0.98, R * 0.2); g.lineTo(R * 0.98, R * 0.2); g.lineTo(wide, low); g.closePath(); g.fill();
    for (const [k, w, a] of [[1, 1.6, 1], [1.5, 1, 0.7]]) line(beam, w, a, () => g.ellipse(0, low, wide * k, wide * k * 0.17, 0, 0, TAU));
    line(beam, 1, 0.8, () => { for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, k = i % 4 ? 1.62 : 1.76; g.moveTo(Math.cos(a) * wide * 1.5, low + Math.sin(a) * wide * 0.255); g.lineTo(Math.cos(a) * wide * k, low + Math.sin(a) * wide * k * 0.17); } });
    // the glass, bright at the edge
    const glass = g.createRadialGradient(0, 0, R * 0.55, 0, 0, R); glass.addColorStop(0, 'rgba(0,0,0,0)'); glass.addColorStop(0.7, b.ink('--breath')); glass.addColorStop(1, b.ink('--full'));
    g.globalAlpha = 1; g.fillStyle = b.ink('--pale'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.fillStyle = glass; g.fill();
    line(trace, 1, 0.5, () => { for (const e of NET) b.line(g, e, false); });
    line(beam, 1, 0.1 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(beam, 1, 0.28, () => { for (const l of b.links) b.bow(g, l, false); });
    b.dots(g, { front: false, pick: i => b.named[i], shape: (g, x, y, r, i) => b.sign(g, b.group[i], x, y, r * 1.5), paint(g, q, alpha) { g.globalAlpha = Math.min(0.5, alpha * 1.4); g.fillStyle = beam; g.fill(); } });
    // in front: what one sees from the side is bright, what looks at the eye is thin
    const sides = [[], []]; for (const e of NET) { b.turn(e[0], e[1], e[2]); if (v[2] > -0.1) sides[+(v[2] < 0.5)].push(e); }
    line(trace, 1, 0.75, () => { for (const e of sides[0]) b.line(g, e, true); }); line(beam, 1, 0.85, () => { for (const e of sides[1]) b.line(g, e, true); });
    line(beam, 1.6, 1, () => g.arc(0, 0, R, 0, TAU));
    b.dust(g, { colour: () => beam });
    line(words, 1, 0.36 * b.hush, () => b.quiet(g, true));
    if (b.links.length) { if (b.slow < 2) line(b.ink('--full'), 4.5, 0.7, () => { for (const l of b.links) b.bow(g, l, true); }); line(words, 1.2, 0.95, () => { for (const l of b.links) b.bow(g, l, true); }); }
    const own = i => b.named[i] && i !== b.chosen, sign = (k, more) => (g, x, y, r, i) => b.sign(g, b.group[i], x, y, r * k + more), faint = a => b.dim > 0.4 && a < 0.34 ? 0.3 : 1;
    b.dots(g, { back: false, pick: own, shape: sign(1.7, 3), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = b.ink('--solid'); g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.7 + 0.9 + (b.state[i] ? 0.8 : 0), b.kindOf(i)), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = beam; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      for (const r of b.rings) line(beam, 1.3, Math.min(1, r.alpha * 1.4), () => g.arc(x, y, r.r + 7, 0, TAU));
      g.globalAlpha = 1; g.fillStyle = b.ink('--solid'); g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 12); g.fill(); g.fillStyle = signal; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 8.5); g.fill();
      const s = 19 + 8 * (1 - b.dim); line(signal, 2, 1, () => { for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + p * s, y + q * (s - 8)); g.lineTo(x + p * s, y + q * s); g.lineTo(x + p * (s - 8), y + q * s); } });
    }
    g.globalAlpha = 1;
  },
};
