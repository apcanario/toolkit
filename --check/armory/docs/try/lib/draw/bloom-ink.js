// The default drawing of a bloom: a hairline at each stage, the lines, thick where they went by and thin where they go, and the playhead with a point on each line. The stage that one picked lies on a soft ground with a bar at its foot, the line is loud and thicker.
import { disc, fill, line, spot } from './ink.js';

export const plain = {
  frame(part, view, still, now, pen) {
    const [g, c] = pen(view);
    if (!g) return;
    const { h, head, y, lines, heights, stages, past, next, chosen } = view, own = k => chosen?.line === k;
    for (const { stage, from, to } of stages) if (stage === chosen?.stage) { g.fillStyle = c.soft; g.fillRect(from, 0, to - from, h); g.fillStyle = c.loud; g.fillRect(from + 2, h - 5, to - from - 4, 3); }
    g.fillStyle = c.line; for (const { from } of stages) g.fillRect(from - c.thin / 2, 0, c.thin, h);
    const way = (points, k) => () => points.forEach(([x, values], i) => g[i ? 'lineTo' : 'moveTo'](x, y(values[k])));
    for (let k = 0; k < lines; k++) { line(g, own(k) ? c.edge : c.quiet, own(k) ? 2.5 : 1.25, way(next, k)); if (own(k)) line(g, c.edge, 6, way(past, k)); line(g, own(k) ? c.loud : c.ink, own(k) ? 4 : 2.5, way(past, k)); }
    g.fillStyle = c.ink; g.fillRect(head - 0.75, 0, 1.5, h);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), r = own(k) ? 8 : 5.5; fill(g, c.under, () => disc(g, head, v, r + 2.5)); if (own(k)) spot(g, c, head, v, r); else fill(g, c.ink, () => disc(g, head, v, r)); }
  },
};
