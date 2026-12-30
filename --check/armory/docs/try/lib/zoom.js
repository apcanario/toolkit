// Zoom: a picture nearer and further away in a place that cuts it, moved over it, by wheel, by mouse and by one or two fingers. No part of its own: `large-picture`, `compare` and `stage` use it, and ui/take.py brings it with them.
// The place of the picture is a view, { zoom, turn, x, y }: 1 is all of it, degrees, and px of its middle from the middle of the stage. The style sheet of the part reads it from --picture-zoom, --picture-turn, --picture-x and --picture-y.
export const STEPS = [1, 1.5, 2, 3, 4, 6, 8], TWICE = 2.5, STILL = 8; // TWICE: the size that two taps give; STILL: px that a tap may tremble
export const between = (low, n, high) => Math.min(high, Math.max(low, n));
export const fresh = () => ({ zoom: 1, turn: 0, x: 0, y: 0 });
/** The next size of the list, or the one before. */
export const stepOf = (zoom, on) => on ? STEPS.find(s => s > zoom + .01) ?? STEPS.at(-1) : STEPS.findLast(s => s < zoom - .01) ?? 1;

/** Nearer or further away. x, y: the point that stays where it is, from the middle of the stage. false: it has that size already. */
export function zoomed(v, zoom, x = 0, y = 0) {
  const to = between(1, zoom, STEPS.at(-1)), by = to / v.zoom;
  if (by === 1) return false;
  v.x = x - (x - v.x) * by; v.y = y - (y - v.y) * by; v.zoom = to;
  return true;
}
/** Holds the view so that the picture goes no further than its own edge, and writes it. wide, high: the picture at 1, as it lies there. Gives back how far it can go to each side.
 *  pictures: what the four names are written on. All that is in it hears of them, so a part whose picture is a page with thousands of words gives none, and writes the view itself. edge: px that stay free between the edge of the picture and that of the stage. */
export function lay(v, stage, wide, high, pictures, edge = 0) {
  const farX = Math.max(0, (wide * v.zoom - stage.clientWidth) / 2 + edge), farY = Math.max(0, (high * v.zoom - stage.clientHeight) / 2 + edge);
  v.x = between(-farX, v.x, farX); v.y = between(-farY, v.y, farY);
  for (const picture of pictures) for (const [name, value] of [['--picture-zoom', v.zoom], ['--picture-turn', `${v.turn}deg`], ['--picture-x', `${v.x}px`], ['--picture-y', `${v.y}px`]]) picture.style.setProperty(name, value);
  stage.toggleAttribute('data-moves', farX > 0 || farY > 0);
  return { farX, farY };
}

/** Two taps at one place: true at the second one. Without `at` it was no tap, and the next one is a first one. */
export function twice() {
  let last = null;
  return (at, time) => { const is = !!(at && last) && time - last.time < 350 && Math.hypot(at.x - last.x, at.y - last.y) < 30; last = at && !is ? { ...at, time } : null; return is; };
}

/** Fingers, the mouse and the wheel on a stage. On the stage itself: a wheel that is heard at the document cannot be kept from the page. A point is { x, y } from the middle of the stage.
 *  to(by, x, y): so many times nearer, at this point; by(x, y): moved so far, by two fingers. wheel(e): is this wheel for the picture? Then the page does not get it.
 *  down(e, at), one(e, at, was), up(e, at, from): one finger or the mouse; `up` comes when no second finger was there, and the browser did not take it away. gone(took): the last one has left, in each case; took: the browser took it away, as for a scroll. */
export function hands(stage, { to, by, wheel = () => true, down: comes, one, up, gone }) {
  const down = new Map(); // finger -> { x, y }
  let from = null; // where the first one came down
  const spot = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.x - r.width / 2, y: e.clientY - r.y - r.height / 2 }; };
  const pair = () => { const [a, b] = [...down.values()]; return { far: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  stage.addEventListener('wheel', e => { if (!wheel(e)) return; e.preventDefault(); const { x, y } = spot(e); to(Math.exp(-between(-120, e.deltaMode ? e.deltaY * 30 : e.deltaY, 120) * (e.ctrlKey ? .01 : .003)), x, y); }, { passive: false });
  stage.addEventListener('dragstart', e => e.preventDefault());
  stage.addEventListener('pointerdown', e => {
    if (e.button || down.size > 1) return;
    try { stage.setPointerCapture(e.pointerId); } catch { /* a pointer of a test, or one that is gone already */ }
    down.set(e.pointerId, spot(e));
    from = down.size === 1 ? { ...spot(e), alone: true } : { ...from, alone: false };
    if (from.alone) comes?.(e, from);
  });
  stage.addEventListener('pointermove', e => {
    const was = down.get(e.pointerId);
    if (!was) return;
    const two = down.size === 2 && pair(), now = spot(e);
    down.set(e.pointerId, now);
    if (two) { const next = pair(); to(next.far / two.far, two.x, two.y); by(next.x - two.x, next.y - two.y); } else one(e, now, was, from);
  });
  const lift = e => {
    if (!down.delete(e.pointerId) || down.size) return;
    if (e.type === 'pointerup' && from.alone) up(e, spot(e), from);
    gone?.(e.type !== 'pointerup');
  };
  for (const type of ['pointerup', 'pointercancel']) stage.addEventListener(type, lift);
}
