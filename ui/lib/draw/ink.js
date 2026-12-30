// What the default drawings on a canvas have in common: who draws, the canvas, its inks, and how a change of look is seen. radar, bloom, strip, sphere, handpan and scenes use it. It has no colour.
// The CSS of a part says who draws (--ink, in draw/<part>.css): the base ("plain"), or the draw.js of the theme ("theme", from --a-ink-by). It says nothing on markup that a theme drew by hand: there wear() alone counts.
// The inks are properties of the canvas itself (color, fill, stroke …) made of the names --a-…, so the browser works each one out. Each has a transition of one step, and its start tells of any change: another theme, another mode, a name that an app writes.
let files, theirs = null;
const heard = new WeakMap(); // canvas -> what draws it again
/** The drawings of the draw.js of the theme: `export const instruments = { radar: { frame(part, view, still, now) { … } } }`. */
function themes(again) {
  files ??= import('../art.js').then(art => art.instruments()).then(all => { theirs = all; }, error => { theirs = {}; console.error(error); });
  files.then(again);
}
/** What draws this part when nobody gave it a drawing (wear()): `plain`, that of the theme, or nothing. again(): draw once more, when that of the theme is there. */
export function drawnBy(part, name, plain, again) {
  const by = getComputedStyle(part).getPropertyValue('--ink').trim();
  if (!by) { bareOf(part); return undefined; }
  if (by !== 'theme') return plain;
  if (!theirs) { themes(again); return plain; }
  return theirs[name] ?? plain;
}
/** Another drawing is put on the part: the canvas of the base goes. */
export const bareOf = part => part.querySelector(':scope > canvas[data-ink]')?.remove();
/** again() at each change of the inks of this canvas. */
export function hears(canvas, again) {
  const was = heard.get(canvas);
  heard.set(canvas, again);
  if (!was) canvas.addEventListener('transitionrun', () => heard.get(canvas)());
}
/** The canvas of a part, made when it draws the first time: under all that a finger touches. */
export function canvasOf(part, again) {
  let canvas = part.querySelector(':scope > canvas[data-ink]');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.dataset.ink = '';
    canvas.setAttribute('aria-hidden', 'true');
    part.prepend(canvas);
  }
  if (again) hears(canvas, again);
  return canvas;
}
/** The inks of a canvas, as colours that are worked out: the ink, what is loud and its edge, a line, what lies under, what is quiet, what is soft; and `thin`, how wide a line is. */
export function inksOf(canvas) {
  const s = getComputedStyle(canvas);
  return { ink: s.color, loud: s.fill, edge: s.caretColor, line: s.stroke, under: s.outlineColor, quiet: s.columnRuleColor, soft: s.textDecorationColor, thin: Math.max(1, parseFloat(s.strokeWidth) || 1) };
}
/** The pen of a part: its canvas in the size of the view and empty, with its inks. Nothing while it has no size. */
export function pen(part, { w, h }, again) {
  const canvas = canvasOf(part, again), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k);
  if (W < 9 || H < 9) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, inksOf(canvas)];
}
/** For a part that draws when it is told to. draw(part, now): what draws it. frame(part, name, plain, now): what draws it when nobody gave it a drawing. A change of look at rest draws the picture of the last time once more. */
export function redraws(draw) {
  const last = new WeakMap(); // part -> { now, raf, again }
  return (part, name, plain, now) => {
    let one = last.get(part);
    if (!one) {
      last.set(part, one = { raf: 0, look: null, wide: part.clientWidth, high: part.clientHeight, again: () => { one.raf ||= requestAnimationFrame(() => { one.raf = 0; if (part.isConnected) draw(part, one.now); }); } });
      // a new size, and the way back from a tab that was closed: what is not there starts no transition, so a change of look while it was away is not heard
      new ResizeObserver(() => { const { clientWidth: wide, clientHeight: high } = part; if (wide === one.wide && high === one.high) return; Object.assign(one, { wide, high }); if (wide && high) one.again(); }).observe(part);
    }
    one.now = now;
    const look = drawnBy(part, name, plain, one.again);
    if (one.look && look !== one.look) bareOf(part); // the draw.js of the theme came: the picture of the base goes, for that one can have a canvas of its own
    one.look = look;
    return look?.frame && ((view, still) => look.frame(part, view, still, now, box => pen(part, box, one.again)));
  };
}
export const TAU = Math.PI * 2;
/** A disc as a path. */
export const disc = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
/** A loud disc, with its edge. */
export const spot = (g, c, x, y, r) => { fill(g, c.loud, () => disc(g, x, y, r)); if (c.edge !== c.loud) line(g, c.edge, 1.25, () => disc(g, x, y, r)); };
/** Fill, or draw the line of, one path. */
export const fill = (g, ink, path) => { g.fillStyle = ink; g.beginPath(); path(); g.fill(); };
export const line = (g, ink, wide, path) => { g.strokeStyle = ink; g.lineWidth = wide; g.beginPath(); path(); g.stroke(); };
