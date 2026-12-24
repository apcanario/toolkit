// Four slots of a day. The deeper the breath, the more of them are full, and the last one is as full as its share.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--ground", "--line", "--work", "--personal", "--family", "--sports"];
export function scene(g, f, ink) {
  const [paper, line, ...hue] = f.c.map(ink), w = f.w / 4;
  g.fillStyle = paper; g.fillRect(0, 0, f.w, f.h);
  for (let i = 0; i < 4; i++) { const part = Math.min(1, Math.max(0, f.level * 4 - i)); g.fillStyle = hue[i]; g.fillRect(i * w, 0, w * part, f.h); }
  g.fillStyle = line; for (let i = 1; i < 4; i++) g.fillRect(Math.round(i * w) - 1, 0, 2, f.h);
}
