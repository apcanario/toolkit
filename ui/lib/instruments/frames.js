// What the instruments have in common: less motion, and the one loop of frames in which the drawing of a look runs. It has no colour, no sound and no node.
const low = matchMedia('(prefers-reduced-motion: reduce)');
/** The system asks for less motion, or the app does (data-still). */
export const still = part => low.matches || part.hasAttribute('data-still');

/** The drawings of one kind of instrument. draw(part, on, now) asks on.look for a frame, and gives back true when the next one is wanted too.
    A frame is asked for one time when a drawing is put on, at each new size, and with each paint(part) of the instrument. At rest nothing runs. */
export function drawings(draw) {
  const worn = new WeakMap(); // part -> { look, raf, off() }
  function paint(part) {
    const on = worn.get(part);
    if (!on || on.raf || !on.look.frame) return;
    on.raf = requestAnimationFrame(now => {
      on.raf = 0;
      if (part.isConnected && draw(part, on, now)) paint(part);
    });
  }
  /** Put the drawing of a look on a part. Gives back off(). */
  function wear(part, look) {
    worn.get(part)?.off();
    const size = new ResizeObserver(() => paint(part)), on = { look, raf: 0, off() { size.disconnect(); cancelAnimationFrame(on.raf); if (worn.get(part) === on) worn.delete(part); } };
    worn.set(part, on);
    size.observe(part);
    paint(part);
    return on.off;
  }
  return { paint, wear, lookOf: part => worn.get(part)?.look };
}
