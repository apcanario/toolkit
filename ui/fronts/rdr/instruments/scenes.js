// A fall of lines: each row is one moment, and now is at the top. It is as wide as the breath was deep then; the dotted lines are the deepest.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--bg", "--green", "--mut"];
export function scene(g, f, ink) {
  const [ground, hue, quiet] = f.c.map(ink), rows = Math.floor(f.h / 8);
  g.fillStyle = ground; g.fillRect(0, 0, f.w, f.h);
  for (let i = 0; i < rows; i++) { const w = 6 + f.before(i * 0.25) * (f.w - 24); g.fillStyle = i ? quiet : hue; g.globalAlpha = 1 - i / rows; g.fillRect((f.w - w) / 2, 6 + i * 8, w, i ? 1 : 4); }
  g.globalAlpha = 1; g.fillStyle = hue; for (let y = 4; y < f.h; y += 8) { g.fillRect(8, y, 1, 3); g.fillRect(f.w - 9, y, 1, 3); }
}
