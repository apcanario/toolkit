// The default drawing of a radar: rings, a dot on each with a short tail behind it, a spoke to each mark that is on. What sounds now is loud, and has a ring: so it is seen with one ink too.
import { TAU, disc, fill, line, spot } from './ink.js';

export const plain = {
  frame(part, view, still, now, pen) {
    const [g, c] = pen(view);
    if (!g) return;
    const { radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, way = t => t * TAU - TAU / 4, at = (t, r) => [x0 + Math.cos(way(t)) * r, y0 + Math.sin(way(t)) * r];
    line(g, c.line, c.thin, () => { for (const { radius } of rings) disc(g, x0, y0, radius); });
    line(g, c.quiet, c.thin, () => { for (const m of marks) if (m.on) { g.moveTo(x0, y0); g.lineTo(...at(m.at, R)); } });
    for (const { radius: r, dots } of rings) {
      const tail = Math.min(0.2, 34 / (TAU * r));
      line(g, c.quiet, 3, () => { for (const d of dots) { g.moveTo(...at(d.at - tail, r)); g.arc(x0, y0, r, way(d.at - tail), way(d.at)); } });
      for (const { at: t, level } of dots) {
        const [x, y] = at(t, r);
        fill(g, c.under, () => disc(g, x, y, 8.5));
        if (level) spot(g, c, x, y, 6); else fill(g, c.ink, () => disc(g, x, y, 6));
        if (level) { g.globalAlpha = Math.min(1, level * 2); line(g, c.edge, 2, () => disc(g, x, y, 11)); g.globalAlpha = 1; }
      }
    }
    fill(g, c.ink, () => disc(g, x0, y0, 2.5));
  },
};
