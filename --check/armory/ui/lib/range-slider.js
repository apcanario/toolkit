// Range slider: two native ranges on one track, for a least and a most. Each thumb is an input of its own: a stop of the Tab key, a name, a value that goes with the form, and the keys of the browser.
// Here: the two do not cross, a press or a drag on the track takes the thumb that is nearer, the words of each value, and --low and --high for the fill.
// The browser gives a finger to the input on top alone, so the inputs hear no pointer (range-slider.css) and the track does it. Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/ . The rule: parts/range-slider.json.
import { define, give, idOf, isControlled, named, partOf, set, within, write } from './core.js';
import { outside } from './entry.js';

const PART = 'range-slider', TWO = ['low', 'high'], heard = new WeakSet(), moved = new WeakSet(), last = new WeakMap(), drags = new Map(); // last: an input -> the value that the app knows; moved: an input whose change is not told yet; drags: a finger -> what it does
const can = input => input && !input.matches(':disabled');
const other = (el, input) => named(el, input.dataset.el === 'low' ? 'high' : 'low');
/** Would it lie past the other one? */
const past = (input, by) => input.dataset.el === 'low' ? +input.value > +by.value : +input.value < +by.value;
/** The one that moved stops at the other one, which stays. */
const hold = (el, input) => { const by = other(el, input); if (by && past(input, by)) input.value = by.value; };
const share = input => { const min = +(input.min || 0), max = +(input.max || 100); return max > min ? (input.value - min) / (max - min) : 0; };
function draw(el) {
  for (const name of TWO) {
    const input = named(el, name), out = named(el, `${name}-says`), at = String(share(input));
    last.set(input, input.value);
    if (isControlled(el)) continue;
    if (el.style.getPropertyValue(`--${name}`) !== at) el.style.setProperty(`--${name}`, at);
    if (!out) continue;
    if (out.dataset.text) write(out, out.dataset.text.replace('{value}', input.value));
    // the thumb says its own words: the output does not say them again
    give(out, 'aria-live', 'off');
    const words = out.textContent.trim();
    if (words) set(input, 'aria-valuetext', words); else input.removeAttribute('aria-valuetext');
  }
}
/** Before the app hears it: a value past the other thumb is never told, and one that did not move is no news. */
const listen = el => { if (heard.has(el)) return; heard.add(el); el.addEventListener('input', e => {
  if (!TWO.includes(e.target.dataset?.el) || !other(el, e.target)) return;
  hold(el, e.target);
  if (last.get(e.target) === e.target.value) e.stopImmediatePropagation(); else { moved.add(e.target); draw(el); }
}, true);
  el.addEventListener('change', e => { if (TWO.includes(e.target.dataset?.el) && !moved.delete(e.target)) e.stopImmediatePropagation(); }, true); };
const line = (el, root) => {
  const [low, high] = TWO.map(name => named(el, name)), head = named(el, 'name');
  if (!low || !high) return;
  if (!isControlled(el)) {
    give(el, 'role', 'group');
    if (head && !el.hasAttribute('aria-label')) give(el, 'aria-labelledby', idOf(head, root));
    // "Price from" and not "from" alone: a list of controls has no groups
    for (const input of [low, high]) { const label = named(el, `${input.dataset.el}-label`); if (label && !input.hasAttribute('aria-label')) give(input, 'aria-labelledby', [head, label].filter(Boolean).map(one => idOf(one, root)).join(' ')); }
  }
  hold(el, low);
  draw(el);
};

/** The place of the middle of a thumb, and the value under a place. The thumb goes from edge to edge, so its middle does not. */
const wayOf = el => { const r = named(el, 'track').getBoundingClientRect(), wide = parseFloat(getComputedStyle(el).getPropertyValue('--thumb')) || 16; return { from: r.left + wide / 2, long: Math.max(1, r.width - wide), wide, back: getComputedStyle(el).direction === 'rtl' }; };
const placeOf = (input, way) => way.from + way.long * (way.back ? 1 - share(input) : share(input));
function valueAt(el, input, x) {
  const way = wayOf(el), at = Math.max(0, Math.min(1, (x - way.from) / way.long)), min = +(input.min || 0), max = +(input.max || 100);
  return min + (way.back ? 1 - at : at) * (max - min);
}
const move = (el, input, x) => tell(el, input, valueAt(el, input, x));
function tell(el, input, value) {
  const was = input.value;
  input.value = value; // the browser puts it on a step
  hold(el, input);
  // the same event as for a key. The browser says nothing of what a script writes
  if (input.value !== was) input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}
/** Which thumb a finger takes: the nearer one. Two that lie on each other: the one on the side of the finger, and on top of both the first move that changes a value says it. */
function take(el, x, way) {
  const two = TWO.map(name => named(el, name)).filter(can);
  if (two.length < 2) return two[0] ?? null;
  const [low, high] = two.map(input => placeOf(input, way));
  if (Math.abs(low - high) >= 1) return Math.abs(x - low) <= Math.abs(x - high) ? two[0] : two[1];
  return Math.abs(x - low) <= way.wide / 2 ? null : (x > low) !== way.back ? two[1] : two[0];
}
const begin = (drag, input) => { Object.assign(drag, { input, was: input.value }); set(drag.el, 'data-held', input.dataset.el); input.focus({ preventScroll: true }); };
function end(e, keep) {
  const drag = drags.get(e.pointerId);
  if (!drag) return;
  drags.delete(e.pointerId);
  drag.el.removeAttribute('data-held');
  const { el, input, was } = drag;
  // on both and no move: the focus goes to the one that has a way to go
  if (!input) { if (keep) named(el, share(named(el, 'low')) > 0 ? 'low' : 'high').focus({ preventScroll: true }); return; }
  if (!keep) tell(el, input, was); else if (drag.jump) move(el, input, e.clientX);
  if (input.value !== was) input.dispatchEvent(new Event('change', { bubbles: true }));
}

define(PART, {
  sync: line,
  // with data-controlled too: the two never cross
  opens(el) { for (const part of within(el, `[data-part="${PART}"]`)) { listen(part); if (isControlled(part)) for (const name of TWO) { const input = named(part, name); if (input) last.set(input, input.value); } } },
  on: {
    reset({ target }) { setTimeout(() => outside(target, `[data-part="${PART}"]`).forEach(el => line(el, el.getRootNode()))); },
    pointerdown(e) {
      const el = partOf(e, PART), track = el && named(el, 'track');
      if (!track?.contains(e.target) || e.button || !e.isPrimary || e.defaultPrevented || !TWO.some(name => can(named(el, name)))) return;
      const way = wayOf(el), input = take(el, e.clientX, way), drag = { el, x: e.clientX, off: 0 };
      e.preventDefault(); // the focus goes to the thumb, and not to the page
      drags.set(e.pointerId, drag);
      try { track.setPointerCapture(e.pointerId); } catch { /* the finger is gone already */ }
      if (!input) { drag.off = e.clientX - placeOf(named(el, 'low'), way); return; }
      begin(drag, input);
      const off = e.clientX - placeOf(input, way);
      // on the thumb itself it is held where it is. On the track it comes to the finger; a touch can still be a scroll of the page, so it comes with the first move or at the end
      if (Math.abs(off) <= way.wide / 2) drag.off = off; else if (e.pointerType === 'touch') drag.jump = true; else move(el, input, e.clientX);
    },
    pointermove(e) {
      const drag = drags.get(e.pointerId);
      if (!drag || e.clientX === drag.x) return;
      if (!drag.input) {
        // a finger that trembles, or goes on past the end of the line, has said nothing yet: the one that goes is one that can
        const [low, high] = TWO.map(name => named(drag.el, name)), would = input => { const copy = input.cloneNode(); copy.value = valueAt(drag.el, input, e.clientX - drag.off); return +copy.value; };
        if (would(high) > +high.value) begin(drag, high); else if (would(low) < +low.value) begin(drag, low); else return;
      }
      if (!can(drag.input)) return;
      drag.jump = false;
      move(drag.el, drag.input, e.clientX - drag.off);
    },
    pointerup: e => end(e, true),
    // the browser took the touch for a scroll: as if nobody had touched it
    pointercancel: e => end(e, false),
  },
  gone(el) { for (const [id, drag] of drags) if (drag.el === el) drags.delete(id); },
});
