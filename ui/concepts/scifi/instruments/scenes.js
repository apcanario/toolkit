// Twelve panes, one behind the other. As many are lit as the breath is deep.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--air", "--trace", "--beam"];
export function scene(g, f, ink) {
  const [air, dim, light] = f.c.map(ink), n = 12, w = (f.w - 24) / n;
  g.fillStyle = air; g.fillRect(0, 0, f.w, f.h);
  for (let i = 0; i < n; i++) { const on = Math.min(1, Math.max(0, f.level * n - i)), x = 12 + i * w; g.globalAlpha = 1; g.fillStyle = dim; g.fillRect(x, f.h - 16, w - 5, 1.5); g.globalAlpha = on; g.fillStyle = light; g.fillRect(x, 16, w - 5, f.h - 30); }
}
