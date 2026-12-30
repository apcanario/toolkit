// Twelve steps in dots of 4 px. As many are lit as the breath is deep, and each has its line.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--bg", "--lamp", "--fg"];
export function scene(g, f, ink) {
  const [paper, lamp, line] = f.c.map(ink), dot = v => Math.round(v / 4) * 4, n = 12, w = f.w / n, foot = dot(f.h - 12);
  g.fillStyle = paper; g.fillRect(0, 0, f.w, f.h);
  for (let i = 0; i < n; i++) {
    const x = dot(i * w), wide = dot((i + 1) * w) - x, high = dot((i + 1) / n * (foot - 12));
    g.fillStyle = line; g.fillRect(x, foot - high, wide, high + 4);
    g.fillStyle = i < Math.round(f.level * n) ? lamp : paper; g.fillRect(x + (i ? 0 : 4), foot - high + 4, wide - 4, high - 4);
  }
}
