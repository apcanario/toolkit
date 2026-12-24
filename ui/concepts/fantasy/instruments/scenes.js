// A fire that one does not see, under the foot of the wall. Its light goes up as far as the breath is deep; the thin line is the farthest.
/** The tokens that it is painted with, in the order of f.c. ink(list) gives the colour as text. */
export const colours = ["--soot", "--rim", "--heart"];
export function scene(g, f, ink) {
  const [dark, rim, heart] = f.c.map(ink), r = Math.max(1, f.level * f.h * 0.95), light = g.createRadialGradient(f.w / 2, f.h, 0, f.w / 2, f.h, r);
  g.fillStyle = dark; g.fillRect(0, 0, f.w, f.h);
  light.addColorStop(0, heart); light.addColorStop(0.5, rim); light.addColorStop(1, dark);
  g.fillStyle = light; g.save(); g.translate(f.w / 2, f.h); g.scale(f.w * 0.48 / (f.h * 0.95), 1); g.translate(-f.w / 2, -f.h); g.beginPath(); g.arc(f.w / 2, f.h, r, Math.PI, 0); g.fill(); g.restore();
  g.strokeStyle = rim; g.lineWidth = 1.5; g.beginPath(); g.ellipse(f.w / 2, f.h, f.w * 0.48, f.h * 0.95, 0, Math.PI, 0); g.stroke();
}
