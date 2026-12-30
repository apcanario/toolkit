// The default scene: a disc that fills as `level` goes from 0 to 1, as a breath does. It is there for an app that has no drawing of its own yet.
import { TAU } from './ink.js';

/** The numbers of a colour as text. */
const text = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
export function plain(g, f) {
  const [ink, line] = f.c.map(text), r = Math.min(f.w, f.h) * 0.36, x = f.w / 2, y = f.h / 2;
  g.strokeStyle = line; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  g.fillStyle = ink; g.beginPath(); g.arc(x, y, r * (0.12 + 0.88 * (f.level ?? 0.5)), 0, TAU); g.fill();
}
