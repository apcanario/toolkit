// The default drawing of a data sphere: one flat ground with an edge, points in the colour of their group, those behind in a quiet one, the links as lines, and a loud ring round what is chosen.
// It is drawn in each frame while the ball turns, so it is few paths: no skin, no light, and one picture for all the small points.
import { disc, fill, line, spot } from './ink.js';

export const plain = {
  frame(part, b, still, now, inks) {
    const { g, R } = b, c = inks(), shape = (g, x, y, r, i) => b.form(g, i, x, y, r * 1.2 + 0.6, b.kindOf(i));
    fill(g, c.soft, () => disc(g, 0, 0, R * 1.03)); line(g, c.line, Math.max(1, c.thin), () => disc(g, 0, 0, R * 1.03));
    const arcs = front => { if (b.links.length) line(g, front ? c.ink : c.quiet, front ? 1.75 : 1, () => { for (const l of b.links) b.bow(g, l, front); }); };
    g.globalAlpha = 0.5; arcs(false);
    b.dots(g, { front: false, pick: i => b.named[i], shape, paint(g, group, alpha) { g.globalAlpha = Math.min(1, alpha * 2.4); g.fillStyle = c.quiet; g.fill(); } });
    g.globalAlpha = 0.45 * b.hush; line(g, c.quiet, 1, () => b.quiet(g, true));
    b.dust(g, { colour: () => c.quiet, alpha: a => Math.max(0.3, a) });
    g.globalAlpha = 1; arcs(true);
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen, shape, paint(g, group, alpha) { g.globalAlpha = Math.min(1, alpha * 1.4); g.fillStyle = b.hue(group); g.fill(); } });
    g.globalAlpha = 1;
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], r = b.r[b.chosen] * 1.2 + 4;
      for (const ring of b.rings) { g.globalAlpha = ring.alpha; line(g, c.edge, 1, () => disc(g, x, y, ring.r)); }
      g.globalAlpha = 1; fill(g, c.under, () => disc(g, x, y, r + 3)); spot(g, c, x, y, r);
    }
  },
};
