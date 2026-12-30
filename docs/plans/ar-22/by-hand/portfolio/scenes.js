// Ten thick rules on the paper. As many are printed as the breath is deep, and the last one is orange.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--ground", "--ink", "--orange"];
export function scene(g, f, ink) {
  const [paper, black, orange] = f.c.map(ink), n = 10, high = f.h / n, on = Math.max(1, Math.round(f.level * n));
  g.fillStyle = paper; g.fillRect(0, 0, f.w, f.h);
  for (let i = 0; i < n; i++) { const y = f.h - (i + 1) * high; g.fillStyle = i === on - 1 ? orange : black; g.fillRect(0, y + 3, f.w, i < on ? high - 6 : 1.5); }
}
