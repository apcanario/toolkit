// rcl: flat points, two tones, a hairline round them and one tilted ring. A point with a name has the colour of its group.
const TAU = Math.PI * 2, RING = Float32Array.from({ length: 363 }, (_, i) => { const a = (i / 3 | 0) / 120 * TAU; return [Math.cos(a) * 1.13, Math.sin(a) * 0.38, Math.sin(a) * 1.06][i % 3]; });
export const look = {
  frame(part, b) {
    const { g, R } = b, ink = b.ink('--fg'), back = b.ink('--back'), red = b.ink('--red');
    if (!ink) return true; // the colours come with the style sheet
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the body: one flat tone, so that it is a thing and not a hole
    g.globalAlpha = 1; g.fillStyle = b.ink('--body'); g.beginPath(); g.arc(0, 0, R * 1.03, 0, TAU); g.fill();
    // and one flat step of it is in the shade: the side away from the light
    g.fillStyle = b.ink('--night'); g.beginPath(); g.arc(0, 0, R * 1.03, 0, TAU); g.arc(-R * 0.24, -R * 0.26, R * 1.06, 0, TAU, true); g.save(); g.clip('evenodd'); g.beginPath(); g.arc(0, 0, R * 1.03, 0, TAU); g.fill(); g.restore();
    line(ink, 1.2, 1, () => g.arc(0, 0, R * 1.03, 0, TAU));
    const ring = 1 - 0.72 * b.dim; // with one chosen the ring steps back: the links are the lines now
    line(back, 1, ring, () => b.line(g, RING, false));
    line(back, 1, 0.16 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(back, 1, 0.7, () => { for (const l of b.links) b.bow(g, l, false); });
    b.dust(g, { size: 1.3, sides: 'both', colour: (q, front) => front ? ink : back, alpha: (a, i) => b.z[i] < 0 ? Math.min(1, a * 3.2) : Math.max(a, 0.24) });
    b.dots(g, { front: false, pick: i => b.named[i], paint(g, group, alpha) { g.globalAlpha = Math.min(1, alpha * 3.2); g.fillStyle = back; g.fill(); } });
    line(ink, 1, 0.3 * b.hush, () => b.quiet(g, true));
    if (b.links.length) line(ink, 1.7, 0.85, () => { for (const l of b.links) b.bow(g, l, true); });
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.3 + 0.4), paint(g, group, alpha) { g.globalAlpha = Math.min(1, alpha * 1.3); g.fillStyle = b.hue(group); g.fill(); } });
    line(ink, 1, ring, () => b.line(g, RING, true));
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      for (const r of b.rings) line(red, 1, r.alpha, () => g.arc(x, y, r.r, 0, TAU));
      g.globalAlpha = 1; g.fillStyle = red; g.beginPath(); g.arc(x, y, b.r[b.chosen] * 1.3 + 4, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  },
};
