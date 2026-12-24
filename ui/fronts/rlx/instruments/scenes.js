// Ten clouds in dots of 3 px, from the foot up. As many are there as the breath is deep; the place of the others is a line.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--sky-bottom", "--foam"];
export function scene(g, f, ink) {
  const [sky, cloud] = f.c.map(ink), dot = v => Math.round(v / 3) * 3;
  g.fillStyle = sky; g.fillRect(0, 0, f.w, f.h);
  g.fillStyle = cloud;
  const wide = f.w / 5, w = dot(wide * 0.74);
  for (let i = 0; i < 10; i++) {
    const x = dot((i % 5 + 0.5) * wide - w / 2), y = dot(f.h * (i < 5 ? 0.78 : 0.4)), high = dot(Math.min(1, Math.max(0, f.level * 10 - i)) * 12);
    g.fillRect(x, y, w, 3);
    if (!high) continue;
    g.fillRect(x, y - high, w, high); g.fillRect(x + dot(w * 0.2), y - 2 * high, dot(w * 0.6), high); g.fillRect(x + dot(w * 0.4), y - 2.75 * high, dot(w * 0.3), 0.75 * high);
  }
}
