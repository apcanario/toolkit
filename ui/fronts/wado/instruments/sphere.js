// wado: a ball wound of cloth. Each belt is a band round the ball; one lies over the other, with a shade at its edge and the rows of its stitches.
const TAU = Math.PI * 2, BELTS = ['belt-blue', 'belt-brown', 'accent-teal', 'accent-gold', 'belt-black'], TILT = [[0.18, 0.96, 0.2], [0.82, -0.3, 0.5], [-0.42, 0.35, 0.84], [0.62, 0.62, -0.48], [-0.75, 0.6, 0.28]].map(v => { const l = Math.hypot(...v); return v.map(c => c / l); }), WIDE = 0.1;
// what lies on top at a place: the belt, 0 is the cloth, and how light it is, 0 to 31
const winding = (x, y, z) => {
  for (let k = 0; k < BELTS.length; k++) { const [a, b, c] = TILT[k], d = a * x + b * y + c * z; if (Math.abs(d) < WIDE) { const row = Math.abs(d) / WIDE; return (k + 1) * 32 + Math.round(26 * (row > 0.86 ? 0.72 : 1) * (Math.abs((row * 4) % 1 - 0.5) < 0.12 ? 0.84 : 1)); } if (Math.abs(d) < WIDE + 0.035) return 17; }
  // the cloth: threads in three ways
  let best = 0, way = 0; for (let k = 0; k < 3; k++) { const d = Math.abs(TILT[k][0] * x + TILT[k][1] * y + TILT[k][2] * z); if (d > best) { best = d; way = k; } }
  const [a, b, c] = TILT[(way + 1) % 3], thread = Math.abs(((a * x + b * y + c * z) * 13 + 40) % 1 - 0.5) * 2;
  return Math.round(24 + 7 * Math.min(1, thread * 2.4));
};
export const look = {
  frame(part, b) {
    const { g, R } = b, red = b.ink('--accent-red'), white = b.ink('--cloth'), knot = b.ink('--knot');
    if (!red || !white) return true; // the colours come with the style sheet
    const { list, at } = b.map('wado', 200, winding, Uint8Array), inks = [b.rgb('--cloth'), ...BELTS.map(n => b.rgb(`--${n}`))], round = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
    // it lies on the floor: its shade
    g.save(); g.scale(1, 0.14); const shade = g.createRadialGradient(0, R * 7.7, 0, 0, R * 7.7, R * 0.9); shade.addColorStop(0, 'rgba(0,0,0,.42)'); shade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = shade; g.fillRect(-R, R * 6.7, 2 * R, R * 2); g.restore();
    const cord = (front, colour, alpha) => { g.beginPath(); b.quiet(g, front); g.lineWidth = 1.2; g.globalAlpha = alpha * b.hush; g.strokeStyle = colour; g.stroke(); g.globalAlpha = 1; };
    cord(false, b.ink('--text-dim'), 0.22);
    b.skin((X, Y, Z, x, y, z) => { const v = list[at(X, Y, Z)], ink = inks[v >> 5], l = (v & 31) / 31 * Math.min(1.04, 0.5 + 0.6 * Math.max(0, -0.42 * x + 0.55 * y + 0.72 * z)); return (255 << 24 | Math.min(255, ink[2] * l) << 16 | Math.min(255, ink[1] * l) << 8 | Math.min(255, ink[0] * l)) >>> 0; }, { cell: 1.8 });
    const steps = i => { g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.lineCap = 'round'; g.lineWidth = i ? 2 : 5; g.strokeStyle = i ? red : white; g.stroke(); };
    b.dust(g, { colour: () => knot, size: 1.1 });
    g.globalAlpha = 1;
    cord(true, knot, 0.5);
    if (b.links.length) { steps(0); steps(1); }
    const places = i => b.named[i] && i !== b.chosen, disc = k => (g, x, y, r) => { const s = (r * 1.35 + 1.4) * k; g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); }, faint = alpha => b.dim > 0.4 && alpha < 0.34 ? 0.3 : 1;
    b.dots(g, { back: false, pick: places, shape: disc(1), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = white; g.fill(); g.lineWidth = 1.4; g.strokeStyle = knot; g.stroke(); } });
    b.dots(g, { back: false, pick: places, shape: (g, x, y, r, i) => b.form(g, i, x, y, (r * 1.35 + 1.4) * (b.state[i] ? 0.8 : 0.58)), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = b.hue(q); g.fill(); } });
    g.globalAlpha = 1;
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.lineWidth = 1.6; g.strokeStyle = red; for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); round(x, y, r.r + 5); g.stroke(); }
      g.globalAlpha = 1; round(x, y, 12); g.fillStyle = white; g.fill(); round(x, y, 9.5); g.fillStyle = red; g.fill();
    }
  },
};
