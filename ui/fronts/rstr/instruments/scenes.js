// One flat colour on the paper of a poster. It stands as high as the breath is deep.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--swiss-paper", "--swiss-red"];
export function scene(g, f, ink) {
  const [paper, red] = f.c.map(ink), high = Math.round(f.level * f.h);
  g.fillStyle = paper; g.fillRect(0, 0, f.w, f.h);
  g.fillStyle = red; g.fillRect(0, f.h - high, f.w, high);
}
