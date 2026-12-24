// rcl: flat points, two tones, a hairline round them and one tilted ring. A point with a name has the colour of its group.
const TAU = Math.PI * 2, RING = Float32Array.from({ length: 363 }, (_, i) => { const a = (i / 3 | 0) / 120 * TAU; return [Math.cos(a) * 1.13, Math.sin(a) * 0.38, Math.sin(a) * 1.06][i % 3]; });
export const look = {
  frame(part, b) {
    const { g, R } = b, ink = b.ink('--fg'), back = b.ink('--back'), red = b.ink('--red');
    if (!ink) return true; // the colours come with the style sheet
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    line(ink, 1, 0.5, () => g.arc(0, 0, R * 1.03, 0, TAU));
    line(back, 1, 1, () => b.line(g, RING, false));
    if (b.links.length) line(ink, 1, 0.16, () => { for (const l of b.links) b.bow(g, l, false); });
    b.dust(g, { sides: 'both', colour: (q, front) => front ? ink : back, alpha: (a, i) => b.z[i] < 0 ? Math.min(1, a * 3.2) : a });
    b.dots(g, { front: false, pick: i => b.named[i], paint(g, group, alpha) { g.globalAlpha = Math.min(1, alpha * 3.2); g.fillStyle = back; g.fill(); } });
    if (b.links.length) line(ink, 1, 0.5, () => { for (const l of b.links) b.bow(g, l, true); });
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen, paint(g, group, alpha) { g.globalAlpha = alpha; g.fillStyle = b.hue(group); g.fill(); } });
    line(ink, 1, 1, () => b.line(g, RING, true));
    if (b.chosen >= 0) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      for (const r of b.rings) line(red, 1, r.alpha, () => g.arc(x, y, r.r, 0, TAU));
      g.globalAlpha = 1; g.fillStyle = red; g.beginPath(); g.arc(x, y, b.r[b.chosen] + 1.5, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  },
};
