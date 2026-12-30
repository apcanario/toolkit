// Layers of the ground, one for each age: the deeper the breath, the more of them lie there.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--card", "--teal", "--gold", "--orange", "--red", "--purple"];
export function scene(g, f, ink) {
  const [air, ...tone] = f.c.map(ink), n = tone.length, high = f.h * 0.9 / n;
  g.fillStyle = air; g.fillRect(0, 0, f.w, f.h);
  for (let i = 0; i < n; i++) {
    const here = Math.min(1, Math.max(0, f.level * n - i)) * high, y = f.h - i * high;
    if (!here) break;
    g.fillStyle = tone[i]; g.fillRect(0, y - here, f.w, here - 3);
  }
}
