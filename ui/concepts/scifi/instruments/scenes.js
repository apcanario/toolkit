// Rings round one centre. As many are heavy as the breath is deep, from the middle to the edge.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--air", "--soft", "--val", "--hi"];
export function scene(g, f, ink) {
  const [air, dim, light, hi] = f.c.map(ink), n = 9, x = f.w / 2, y = f.h / 2, far = Math.min(x, y) - 14, TAU = Math.PI * 2;
  g.globalAlpha = 1; g.fillStyle = air; g.fillRect(0, 0, f.w, f.h);
  g.strokeStyle = dim; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, to = far + (i % 6 ? 5 : 9); g.moveTo(x + Math.cos(a) * (far + 1), y + Math.sin(a) * (far + 1)); g.lineTo(x + Math.cos(a) * to, y + Math.sin(a) * to); } g.stroke();
  for (let i = 0; i < n; i++) {
    const r = far * (i + 1.4) / (n + 0.8), on = Math.min(1, Math.max(0, f.level * n - i)), from = i * 0.42;
    g.globalAlpha = 1; g.strokeStyle = dim; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
    if (on) { g.globalAlpha = on; g.strokeStyle = light; g.lineWidth = Math.min(9, far / 16); for (const s of [0, Math.PI]) { g.beginPath(); g.arc(x, y, r, from + s + 0.12, from + s + Math.PI - 0.12); g.stroke(); } }
  }
  g.globalAlpha = 1; g.fillStyle = hi; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill();
}
