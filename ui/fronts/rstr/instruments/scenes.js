// A poster of three strips, first with no ink. The ink stands as high as the breath is deep: at the end of a breath in, the whole poster is printed.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--inner", "--edge", "--paper", "--paper-ink", "--alarm", "--main"];
export function scene(g, f, ink) {
  const [blank, line, paper, black, hot, edge] = f.c.map(ink), high = f.h / 3, k = high / 100, top = f.h * (1 - f.level);
  // each strip: its paper, its figure and what is in it, 200 by 100, as in ../front.js
  const strips = [
    [paper, black, 'M0 100A100 100 0 0 1 200 100Z', hot, 'M62 100A38 38 0 0 1 138 100Z'],
    [hot, black, 'M0 0H200L128 50L200 100H0L72 50Z', paper, 'M0 0L72 50L0 100ZM200 0L128 50L200 100Z'],
    [black, paper, 'M0 0H200V33H167V67H133V100H67V67H33V33H0Z', hot, 'M80 0H120V60H80Z'],
  ].map(([ground, a, one, b, two]) => [ground, a, new Path2D(one), b, new Path2D(two)]);
  const each = draw => strips.forEach((s, i) => { g.save(); g.translate(f.w / 2 - 100 * k, i * high); g.scale(k, k); draw(s); g.restore(); });
  g.fillStyle = blank; g.fillRect(0, 0, f.w, f.h);
  g.strokeStyle = line; g.lineWidth = 1.5 / k; each(([, , one, , two]) => { g.stroke(one); g.stroke(two); });
  g.save(); g.beginPath(); g.rect(0, top, f.w, f.h - top); g.clip();
  each(([ground, a, one, b, two]) => { g.fillStyle = ground; g.fillRect(-900, 0, 2000, 100); g.fillStyle = a; g.fill(one); g.fillStyle = b; g.fill(two); });
  g.restore();
  g.fillStyle = blank; for (const i of [1, 2]) g.fillRect(0, Math.round(i * high), f.w, 1);
  g.fillStyle = edge; g.fillRect(0, Math.min(f.h - 3, top - 1.5), f.w, 3);
}
