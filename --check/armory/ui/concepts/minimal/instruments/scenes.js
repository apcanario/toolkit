// One black plane. Its edge is the breath.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--paper", "--ink"];
export function scene(g, f, ink) {
  const [paper, black] = f.c.map(ink);
  g.fillStyle = paper; g.fillRect(0, 0, f.w, f.h);
  g.fillStyle = black; g.fillRect(0, 0, Math.round(f.level * f.w), f.h);
}
