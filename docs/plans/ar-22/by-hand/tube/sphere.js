// tube: a globe of wire, twelve lines from pole to pole and five round it, each in short pieces, so that a piece is near or far.
const TAU = Math.PI * 2, NET = (() => {
  const at = (lo, la) => [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], out = [], add = (a, b) => out.push(Float32Array.from([...a, ...b]));
  for (let i = 0; i < 12; i++) for (let j = 0; j < 14; j++) add(at(i / 12 * TAU, (j / 14 - .5) * Math.PI), at(i / 12 * TAU, ((j + 1) / 14 - .5) * Math.PI));
  for (const la of [-60, -30, 0, 30, 60]) for (let i = 0; i < 36; i++) add(at(i / 36 * TAU, la / 180 * Math.PI), at((i + 1) / 36 * TAU, la / 180 * Math.PI));
  return out;
})();
export const look = {
  frame(part, b) {
    const { g, R } = b, beam = b.ink('--beam'), hot = b.ink('--hot'), signal = b.ink('--signal'), far = b.ink('--far'), deep = b.ink('--deep'), back = b.ink('--back');
    if (!beam || !signal || !back) return true; // the colours come with the style sheet
    const arcs = part.hasAttribute('data-arcs'), line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    line(deep, 1, arcs ? .4 : .7, () => { for (const e of NET) b.line(g, e, false); });
    line(beam, 1, .17 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(far, 1, .4, () => { for (const l of b.links) b.bow(g, l, false); });
    b.dots(g, { front: false, pick: i => b.named[i], shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.4, b.kindOf(i)), paint(g, q, alpha) { g.globalAlpha = Math.min(.45, alpha * 1.3); g.fillStyle = beam; g.fill(); } });
    line(far, 1.2, arcs ? .42 : 1, () => { for (const e of NET) b.line(g, e, true); });
    line(b.ink('--glow'), 9, 1, () => g.arc(0, 0, R, 0, TAU)); line(beam, parseFloat(getComputedStyle(part).getPropertyValue('--thick')) || 2, 1, () => g.arc(0, 0, R, 0, TAU));
    // the quiet arcs stand over the wire, which goes back for them
    line(beam, 1, .36 * b.hush, () => b.quiet(g, true));
    b.dust(g, { colour: () => beam });
    if (b.links.length) line(beam, 1.6, 1, () => { for (const l of b.links) b.bow(g, l, true); });
    const own = i => b.named[i] && i !== b.chosen, form = (more, state) => (g, x, y, r, i) => b.form(g, i, x, y, r + more, b.kindOf(i), state), faint = a => b.dim > .4 && a < .34 ? .3 : 1;
    b.dots(g, { back: false, pick: own, shape: form(2.2, 0), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = back; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: form(.5), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = hot; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], s = 17 + 9 * (1 - b.dim);
      for (const r of b.rings) line(beam, 1.3, Math.min(1, r.alpha * 1.4), () => g.arc(x, y, r.r + 7, 0, TAU));
      g.globalAlpha = 1; g.fillStyle = back; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 12); g.fill(); g.fillStyle = signal; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 8.5); g.fill();
      line(signal, 2.25, 1, () => g.rect(x - s, y - s, s * 2, s * 2));
    }
    g.globalAlpha = 1;
  },
};
