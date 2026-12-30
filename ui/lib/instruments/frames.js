// What the instruments have in common: less motion, and the one loop of frames in which the drawing of a look runs. It has no colour, no sound and no node.
const low = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
/** The system asks for less motion, or the app does (data-still). */
export const still = part => low.matches || part.hasAttribute('data-still');

/** The drawings of one kind of instrument. draw(part, on, now) asks on.look for a frame, and gives back true when the next one is wanted too.
    A frame is asked for one time when a drawing is put on, at each new size, and with each paint(part) of the instrument. At rest nothing runs. */
/* base(part): what draws a part that nobody gave a drawing, asked again with each paint(). */
export function drawings(draw, base) {
  const worn = new WeakMap(); // part -> { look, raf, off() }
  function paint(part) {
    let on = worn.get(part);
    if (base && (!on || on.base)) {
      const look = base(part);
      if (look !== on?.look) {
        on?.off();
        if (look?.frame) { wear(part, look); worn.get(part).base = true; }
        return;
      }
    }
    if (!on || on.raf || !on.look.frame) return;
    on.raf = requestAnimationFrame(now => {
      on.raf = 0;
      if (part.isConnected && draw(part, on, now)) paint(part);
    });
  }
  /** Put a drawing on a part. Gives back off(). null: none, and the base draws it. */
  function wear(part, look) {
    worn.get(part)?.off();
    if (!look) { begun.delete(part); begin(part); return () => {}; } // in a frame of its own: in the frame of a change of look the question alone would make the browser work out all styles
    const size = new ResizeObserver(() => paint(part)), on = { look, raf: 0, off() { size.disconnect(); cancelAnimationFrame(on.raf); if (worn.get(part) === on) worn.delete(part); } };
    worn.set(part, on);
    size.observe(part);
    paint(part);
    return on.off;
  }
  const begun = new WeakSet();
  /** The first question who draws, one time for each part: a theme can have a drawing at rest too. */
  function begin(part) { if (!base || begun.has(part)) return; begun.add(part); requestAnimationFrame(() => { if (part.isConnected) paint(part); }); }
  return { paint, wear, begin, lookOf: part => worn.get(part)?.look ?? base?.(part) };
}

/** The frames of a part that draws only when it is told to (radar, bloom, strip), on a page with no clock of its own. draw(now) draws one picture, and gives back true when the next one is wanted too.
    go() asks for a picture: after a change of the app, and to let it run. The start, a new size and the way back into view ask for one too. Out of view (less a fifth of the window) and at rest nothing runs. An app with a frame of its own does not need it. */
export function loop(part, draw) {
  let raf = 0, seen = true; // until the browser says where it is
  const run = now => { raf = 0; if (part.isConnected && draw(now) === true) go(); };
  const go = () => { if (seen) raf ||= requestAnimationFrame(run); };
  const size = new ResizeObserver(go), view = new IntersectionObserver(list => { seen = list.at(-1).isIntersecting; go(); }, { rootMargin: '20% 0px' });
  size.observe(part);
  view.observe(part);
  return { go, stop() { seen = false; size.disconnect(); view.disconnect(); cancelAnimationFrame(raf); raf = 0; } };
}
