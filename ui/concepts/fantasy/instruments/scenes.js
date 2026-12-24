// The moon over slow water, as an engraver draws it. The breath uncovers the moon: a thin line of it when one has breathed out, all of it when one is full; its light on the water is as wide.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--sunk", "--line", "--slot", "--lit", "--lit-high"];
export function scene(g, f, ink) {
  const [night, line, slot, lit, high] = f.c.map(ink), { w, h } = f, k = Math.min(1, Math.max(0, f.level)), sea = Math.round(h * 0.68), r = Math.min(h * 0.22, w * 0.2), x = w / 2, y = sea - r - h * 0.09, TAU = Math.PI * 2;
  g.fillStyle = night; g.fillRect(0, 0, w, h);
  // the moon, dark, and the part of it that has light: half of the edge, and an arc that goes from that edge to the other one
  g.fillStyle = slot; g.beginPath(); g.arc(x, y, r + 1.5, 0, TAU); g.fill();
  const seen = 0.06 + 0.94 * k, bow = r * (1 - 2 * seen);
  g.fillStyle = high; g.beginPath(); g.arc(x, y, r - 1, Math.PI / 2, -Math.PI / 2); g.ellipse(x, y, Math.max(0.01, Math.abs(bow) - 1), r - 1, 0, -Math.PI / 2, Math.PI / 2, bow > 0); g.fill();
  // its rays: the longer the more of it is seen
  g.strokeStyle = line; g.lineWidth = 1; g.beginPath();
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, c = Math.cos(a), s = Math.sin(a), from = r + 7, to = from + 3 + r * 0.28 * k * (i % 2 ? 0.6 : 1); if (y + s * to < sea - 3) { g.moveTo(x + c * from, y + s * from); g.lineTo(x + c * to, y + s * to); } }
  g.stroke();
  // the water: lines that are farther apart the nearer they are, each with its gaps; under the moon they are light
  for (let i = 0, at = sea; at < h; i++, at += 4 + i * 1.6) {
    const gap = 5 + i * 2, half = r * (0.35 + 0.2 * i) * (0.25 + 0.75 * k), slip = i % 2 * w * 0.09;
    g.strokeStyle = line; g.lineWidth = 1; g.beginPath();
    for (let a = -slip; a < w; a += w * 0.31) { g.moveTo(a, at + 0.5); g.lineTo(a + w * 0.31 - gap, at + 0.5); }
    g.stroke();
    g.fillStyle = slot; g.fillRect(x - half - 1.5, at - 2, half * 2 + 3, 5); g.fillStyle = lit; g.fillRect(x - half, at - 0.5, half * 2, 2);
  }
}
