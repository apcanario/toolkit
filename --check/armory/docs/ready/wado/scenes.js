// Two paper doors in front of a garden. They stand open as far as the breath is deep.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--surface-bg", "--text-dim", "--accent-teal"];
export function scene(g, f, ink) {
  const [wall, wood, garden] = f.c.map(ink), high = f.h / 4, half = f.w / 2, open = f.level * half;
  g.fillStyle = garden; g.fillRect(0, 0, f.w, f.h);
  for (const side of [-1, 1]) {
    const x = side < 0 ? -open : half + open;
    g.fillStyle = wall; g.fillRect(x, 0, half, f.h); g.strokeStyle = wood; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) g.strokeRect(x + 1 + i * (half - 2) / 3, k * high + 1, (half - 2) / 3, high);
  }
}
