// Strokes: for a part that a finger draws on, and for a canvas of an app. No part of its own: ui/take.py brings it with each part that imports it, or by its name.
//   import { noThrow } from './strokes.js'; noThrow(canvas, 'canvas');
const drawnOn = new WeakMap(); // part -> where a stroke begins on it: [{ what, side }]

/** A finger that leaves the glass while it still moves is a throw for the browser, also where nothing scrolls, and the next tap on the page only ends it, with no click.
 *  So a part that a finger draws on uses that way itself. what: where a stroke begins, the elements with touch-action: none.
 *  side: only the way to the side counts, for elements with touch-action: pan-y; with pinch-zoom, two fingers stay with the browser.
 *  A second call, from an app too, adds a place; the same call again adds nothing. Where the app has touch-action: none round the part, all of it counts. */
export function noThrow(part, what, side = false) {
  const places = drawnOn.get(part) ?? [], heard = places.length;
  if (!places.some(o => o.what === what && o.side === side)) places.push({ what, side });
  if (heard) return;
  drawnOn.set(part, places);
  const from = new Map(); // finger -> where it came down, and in which places
  const placesAt = el => places.filter(o => el.closest(o.what)), isMany = e => e.touches.length > 1;
  const move = e => {
    const two = isMany(e);
    // far: it went anywhere; side: to the side, alone; both stay until it lifts. pair: one of two that may not zoom (shut), to the side or not yet up or down
    // One finger alone may tremble by 5 px in a tap. With a second one the first px counts: when that is let through, the browser asks no more
    for (const t of e.changedTouches) {
      const at = from.get(t.identifier), x = t.clientX - at?.x, y = t.clientY - at?.y;
      if (!at || Math.hypot(x, y) <= (at.many || two ? 0 : 5)) continue;
      at.far = true;
      const lead = Math.abs(x) - Math.abs(y);
      if (two) at.pair = at.shut && (lead > 0 || at.pair !== false && lead > -5); else if (lead > 0) at.side = true;
    }
    if (!e.cancelable || e.defaultPrevented) return;
    const goes = side => [...e.changedTouches].some(t => { const at = from.get(t.identifier) ?? { far: true, side: true }; return side ? two ? at.pair : at.side : at.far; });
    if ((from.get(e.changedTouches[0].identifier)?.held ?? placesAt(e.target)).some(o => goes(o.side)) || goes(false) && isStuck(e.target.isConnected ? e.target : part)) e.preventDefault();
  };
  const second = e => { if (isMany(e)) for (const at of from.values()) at.many = true; }; // anywhere on the page
  const leave = e => {
    for (const t of e.changedTouches) from.delete(t.identifier);
    if (!from.size) part.ownerDocument.removeEventListener('touchstart', second, true);
    if (e.target === part || e.targetTouches.length) return;
    hears(e.target, 'removeEventListener');
  };
  const hears = (el, how = 'addEventListener') => { el[how]('touchmove', move, { passive: false }); for (const end of ['touchend', 'touchcancel']) el[how](end, leave, { passive: true }); };
  part.addEventListener('touchstart', e => {
    const { target } = e, held = placesAt(target), shut = held.some(o => o.side) && isStuck(target, /^(none|pan[^z]*)$/);
    for (const t of e.changedTouches) from.set(t.identifier, { x: t.clientX, y: t.clientY, held, many: isMany(e), shut });
    part.ownerDocument.addEventListener('touchstart', second, { capture: true, passive: true });
    // an app can draw the part anew under a finger, which still belongs to the old element
    if (target !== part) hears(target);
  }, { passive: true });
  hears(part);
}
// this element, or one round it, has touch-action: none (or what `no` says)
const isStuck = (el, no = /none/) => el?.nodeType === 1 && (no.test(getComputedStyle(el).touchAction) || isStuck(el.parentElement ?? el.getRootNode().host, no));
