// tube: a shaft of eight frames. With the breath the light comes through it to the eye, frame by frame.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--glass", "--far", "--beam"];
export function scene(g, f, ink) {
  const [ground, dim, light] = f.c.map(ink), n = 8, x = f.w / 2, y = f.h / 2, at = i => 1 / (1 + (n - 1 - i) * .55), box = k => [x - k * (x - 10), y - k * (y - 10), k * 2 * (x - 10), k * 2 * (y - 10)];
  g.globalAlpha = 1; g.fillStyle = ground; g.fillRect(0, 0, f.w, f.h);
  g.strokeStyle = dim; g.lineWidth = 1; g.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + a * at(0) * (x - 10), y + b * at(0) * (y - 10)); g.lineTo(x + a * (x - 10), y + b * (y - 10)); } g.stroke();
  for (let i = 0; i < n; i++) { const on = Math.min(1, Math.max(0, f.level * n - i)); g.globalAlpha = 1; g.strokeStyle = dim; g.lineWidth = 1; g.strokeRect(...box(at(i))); g.globalAlpha = on; g.strokeStyle = light; g.lineWidth = 1.5 + i * .35; g.strokeRect(...box(at(i))); }
  g.globalAlpha = 1; g.fillStyle = light; g.fillRect(...box(at(0) * .5));
}
