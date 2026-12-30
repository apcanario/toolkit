// ram: a ball of flat patches with thick seams. The patches are the places that are nearest to the middle of a group; they are worked out one time for each number of groups.
const TAU = Math.PI * 2, balls = new Map();
function sewn(b) {
  const G = b.groups.length;
  if (balls.has(G)) return balls.get(G);
  const mid = b.groups.map((_, i) => { const y = 1 - 2 * (i + 0.5) / G, r = Math.sqrt(1 - y * y), t = i * 2.39996; return [Math.cos(t) * r, y, Math.sin(t) * r]; }), near = (x, y, z) => { let best = 0, far = -2; for (let i = 0; i < G; i++) { const d = x * mid[i][0] + y * mid[i][1] + z * mid[i][2]; if (d > far) { far = d; best = i; } } return best; };
  // a seam lies halfway between two middles, where no third one is nearer
  const seams = [];
  for (let i = 0; i < G; i++) for (let j = i + 1; j < G; j++) {
    const n = mid[i].map((v, k) => v - mid[j][k]), l = Math.hypot(...n), [a, c, d] = n.map(v => v / l), u = Math.hypot(a, d) > 0.1 ? [d, 0, -a] : [1, 0, 0], ul = Math.hypot(...u), [ux, uy, uz] = u.map(v => v / ul), [vx, vy, vz] = [c * uz - d * uy, d * ux - a * uz, a * uy - c * ux];
    let run = [];
    for (let s = 0; s <= 120; s++) { const t = s / 120 * TAU, p = [ux * Math.cos(t) + vx * Math.sin(t), uy * Math.cos(t) + vy * Math.sin(t), uz * Math.cos(t) + vz * Math.sin(t)], own = p.reduce((q, v, k) => q + v * mid[i][k], 0); if (mid.every((m, k) => k === i || k === j || m[0] * p[0] + m[1] * p[1] + m[2] * p[2] <= own + 0.015)) run.push(...p); else { if (run.length > 3) seams.push(Float32Array.from(run)); run = []; } }
    if (run.length > 3) seams.push(Float32Array.from(run));
  }
  balls.set(G, { seams, near });
  return balls.get(G);
}
export const look = {
  frame(part, b) {
    const { g, R } = b, dark = b.ink('--dark'), pale = b.ink('--pale'), line = b.ink('--line');
    if (!dark) return true; // the colours come with the style sheet
    const { seams, near } = sewn(b), patch = b.map(`ram ${b.groups.length}`, 128, near, Uint8Array), off = b.groups.map((_, q) => part.querySelectorAll('button[data-group]')[q]?.getAttribute('aria-pressed') === 'false'), word = ([r, q, s]) => (255 << 24 | s << 16 | q << 8 | r) >>> 0, stock = b.rgb('--pale'), hues = b.groups.map((_, q) => word(off[q] ? stock : b.rgb(`--r${b.role(q)}`))), { list, at } = patch;
    g.strokeStyle = line; g.lineWidth = 1.5; g.globalAlpha = 0.1 * b.hush; g.beginPath(); b.quiet(g, false); g.stroke(); g.globalAlpha = 1;
    b.skin((x, y, z) => hues[list[at(x, y, z)]], { cell: 2.5, smooth: false, round: true });
    const seam = (w, colour) => { g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = colour; g.stroke(); };
    g.beginPath(); for (const s of seams) b.line(g, s, true); seam(5, dark);
    const box = (k, less = 0) => (g, x, y, r) => { const s = r * k - less; g.rect(x - s, y - s, 2 * s, 2 * s); };
    g.globalAlpha = 0.2; g.fillStyle = dark; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(-R * 0.2, -R * 0.22, R * 1.04, 0, TAU, true); g.save(); g.clip('evenodd'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore();
    g.globalAlpha = 1; g.strokeStyle = pale; g.lineCap = 'butt'; g.lineWidth = R * 0.055; g.beginPath(); g.arc(0, 0, R * 0.84, TAU * 0.55, TAU * 0.63); g.moveTo(Math.cos(TAU * 0.645) * R * 0.84, Math.sin(TAU * 0.645) * R * 0.84); g.arc(0, 0, R * 0.84, TAU * 0.645, TAU * 0.665); g.stroke();
    b.dust(g, { colour: () => dark, size: 1.15, alpha: (a, i) => b.bright(i) && a > 0.1 ? 1 : 0.2 });
    g.globalAlpha = 1;
    g.globalAlpha = 0.36 * b.hush; g.beginPath(); b.quiet(g, true); seam(1.5, dark); g.globalAlpha = 1;
    if (b.links.length) { g.beginPath(); for (const l of b.links) b.bow(g, l, true); seam(4.5, pale); seam(2, dark); }
    // the boxes: ink round their hue. With one chosen, those it does not know are small
    const known = i => b.named[i] && i !== b.chosen, size = i => b.dim && !b.near[i] ? 1 - 0.55 * b.dim : 1;
    b.dots(g, { back: false, pick: known, shape: (g, x, y, r, i) => box(1.5 * size(i), -2.2)(g, x, y, r), paint(g) { g.fillStyle = dark; g.fill(); } });
    b.dots(g, { back: false, pick: known, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.5 * size(i) / 0.88, 1), paint(g, q) { g.fillStyle = b.hue(q); g.fill(); } });
    g.beginPath(); g.arc(0, 0, R, 0, TAU); g.lineWidth = 6; g.strokeStyle = dark; g.stroke();
    g.beginPath(); g.arc(0, 0, R + 4, 0, TAU); g.lineWidth = 2; g.strokeStyle = line; g.stroke();
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], s = 11;
      for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); g.strokeStyle = dark; g.lineWidth = 2; g.strokeRect(x - r.r - 3, y - r.r - 3, 2 * r.r + 6, 2 * r.r + 6); }
      g.globalAlpha = 1; g.fillStyle = pale; g.fillRect(x - s - 2, y - s - 2, 2 * s + 4, 2 * s + 4); g.fillStyle = dark; g.fillRect(x - s, y - s, 2 * s, 2 * s);
      g.beginPath(); g.moveTo(x - 5.5, y); g.lineTo(x - 1.5, y + 4.5); g.lineTo(x + 6, y - 5); g.lineCap = 'butt'; g.lineJoin = 'miter'; g.lineWidth = 3; g.strokeStyle = pale; g.stroke();
    }
  },
};
