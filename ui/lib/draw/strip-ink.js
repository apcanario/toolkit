// The default drawing of a strip: a line with a stroke for each step, longer for a step of the chord, and a disc for each note. A note of another kind (data-other, as the bass) is a ring.
import { disc, fill, line, spot } from './ink.js';

export const plain = {
  frame(part, view, still, now, pen) {
    const [g, c] = pen(view);
    if (!g) return;
    const { w, h, ticks, notes } = view, mid = h / 2, other = [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
    g.fillStyle = c.line; g.fillRect(0, mid - c.thin / 2, w, c.thin);
    for (const on of [false, true]) { g.fillStyle = on ? c.ink : c.quiet; for (const t of ticks) if (t.on === on) g.fillRect(t.x - (on ? 1 : 0.5), mid - (on ? 11 : 3), on ? 2 : 1, on ? 22 : 6); }
    for (const { i, x } of notes) {
      fill(g, c.under, () => disc(g, x, mid, 9.5));
      if (other[i]) line(g, c.ink, 2.5, () => disc(g, x, mid, 6)); else spot(g, c, x, mid, 6.5);
    }
  },
};
