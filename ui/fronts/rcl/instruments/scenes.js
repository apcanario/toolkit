// One moon. It is new when the breath is out and full when it is in.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--bg", "--fg"];
export function scene(g, f, ink) {
  const [night, light] = f.c.map(ink), r = f.h * 0.4, x = f.w / 2, y = f.h / 2, k = 1 - 2 * f.level;
  g.fillStyle = night; g.fillRect(0, 0, f.w, f.h);
  g.fillStyle = light; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, Math.PI / 2); g.ellipse(x, y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); g.fill();
  g.strokeStyle = light; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
}
