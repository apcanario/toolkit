// Three rows of lights in the water, from the foot up: as many of them shine as the breath is deep.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--b1", "--c2", "--lit"];
export function scene(g, f, ink) {
  const [deep, water, light] = f.c.map(ink);
  g.fillStyle = deep; g.fillRect(0, 0, f.w, f.h);
  const w = f.w / 7, h = f.h / 3, r = Math.min(w, h) * 0.32;
  g.strokeStyle = water; g.fillStyle = light; g.lineWidth = 1.5;
  for (let i = 0; i < 21; i++) {
    const x = (i % 7 + 0.5) * w, y = f.h - (Math.floor(i / 7) + 0.5) * h, on = Math.min(1, Math.max(0, f.level * 21 - i));
    g.globalAlpha = 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
    g.globalAlpha = on; g.beginPath(); g.arc(x, y, r - 3, 0, 7); g.fill();
  }
}
