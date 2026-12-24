// One reel of tape in the window. It has as much tape on it as the breath is deep; the thin ring is a full one.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--win", "--wtx", "--orange"];
export function scene(g, f, ink) {
  const [glass, light, tape] = f.c.map(ink), x = f.w / 2, y = f.h / 2, hub = f.h * 0.09, full = f.h * 0.42;
  const round = (r, how) => { g.beginPath(); g.arc(x, y, r, 0, 7); g[how](); };
  g.fillStyle = glass; g.fillRect(0, 0, f.w, f.h);
  g.fillStyle = tape; round(hub + f.level * (full - hub), 'fill');
  g.fillStyle = light; round(hub, 'fill');
  g.strokeStyle = light; g.lineWidth = 1.5; round(full, 'stroke');
}
