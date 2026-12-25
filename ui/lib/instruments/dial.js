// Dial: one value that a finger drags up and down. A native input has the value, its name, its limits and its steps, so keys and a screen reader have it; a look draws on --at.
// Three layouts, one behaviour: a dial (dial.html), a number (number-drag.html: the input is type=number, a tap types it) and a fader (fader.html: a track, and the drag is as long as the track).
// Where all of it is belongs to the library (dial.css), the same in each look. The library has no sound, no colour and no words.
// How it plays comes from github.com/apcanario/groovebox at 617f681: src/ui/components.tsx:13 and :193 (from anywhere on it, up is more, 220 px for all of it; it never turns with a circle),
// src/ui/App.tsx:483 (the tempo: 400 px), src/ui/components.tsx:360 (the fader: the track itself is the way; a touch alone changes nothing). The fine drag, the standard value, the wheel, the keys
// and the typing are of the library.
//   import './instruments/dial.js'; import { mount } from './core.js'; mount(document);
//   part.addEventListener('partchange', e => { const { value, at, by } = e.detail; … });   a value of the app: input.value = 40; sync(part)
import { all, define, give, idOf, isControlled, isOff, named, noThrow, partOf, send, set, sync, write } from '../core.js';

const PART = 'dial', ROOTS = Symbol.for('toolkit.lib.roots');
const WAY = 220, NUMBER_WAY = 400;     // px from one end to the other
const SLOP = 3;                        // px that a finger that taps may move
const ASIDE = 72, FINE = 0.2;          // px to the side that make a drag fine, and how much of it counts then
const COVER = 26;                      // px round the value where a finger is on it
const BESIDE = 96;                     // px that the words beside a finger need, from the middle of the part
const TWICE = 350, NEAR = 24;          // ms and px between two taps that are one double tap
const fingers = new Map(), taps = new WeakMap(), rolled = new WeakMap(), before = new WeakMap(), heard = new WeakSet(); // pointerId -> finger; part -> its last tap; part -> the rest of the wheel; part -> the value before one types; elements with a listener of their own
let own = false, tapped = false;       // a change that the library itself sends; a focus that comes from a tap

const inputOf = part => named(part, 'input');
const isNumber = input => input.type === 'number';
const clamp = v => Math.min(1, Math.max(0, v));
const ends = input => [+(input.min || 0), +(input.max || 100)];
const stepOf = input => { const [min, max] = ends(input); return input.step === 'any' ? (max - min) / 100 : +(input.step || 1); };
const placeOf = (input, value = input.value) => { const [min, max] = ends(input); return max > min ? clamp((value - min) / (max - min)) : 0; };
/** The nearest value that the input takes. */
function near(input, value) {
  const [min, max] = ends(input), v = Math.min(max, Math.max(min, value));
  return input.step === 'any' ? v : Math.min(max, +(min + Math.round((v - min) / stepOf(input)) * stepOf(input)).toFixed(6));
}
const homeOf = input => { const [min, max] = ends(input), first = input.getAttribute('value'); return near(input, first === null || first === '' ? (min + max) / 2 : +first); };
const isMounted = part => globalThis[ROOTS]?.has(part.getRootNode());
const isTyping = part => part.hasAttribute('data-typing');
const offPart = part => isOff(part) || !inputOf(part) || isOff(inputOf(part));

/** What one sees and hears of the value. */
function show(part) {
  const input = inputOf(part), out = named(part, 'value'), at = String(+placeOf(input).toFixed(5));
  if (part.style.getPropertyValue('--at') !== at) part.style.setProperty('--at', at);
  if (part.dataset.text) out ? write(out, part.dataset.text.replace('{value}', input.value)) : set(input, 'aria-valuetext', part.dataset.text.replace('{value}', input.value));
  const words = out?.textContent.trim();
  if (words) set(input, 'aria-valuetext', words);
  if (part.hasAttribute('data-said')) say(part);
}
/** One change: the app hears it first, in the task of the input, and may refuse it. */
function change(part, value, by, fine = false) {
  const input = inputOf(part), to = near(input, value), was = by === 'type' || by === 'click' ? before.get(part) : +input.value;
  if (to === was) return false;
  if (!send(part, { value: to, at: placeOf(input, to), by, fine, item: input })) return false;
  input.value = to;
  before.set(part, to);
  show(part);
  return true;
}
/** The change is done: the native event, for a form and for an app that hears only the end. */
function done(part) { own = true; try { inputOf(part).dispatchEvent(new Event('change', { bubbles: true })); } finally { own = false; } }
const once = (part, value, by) => { const other = change(part, value, by); if (other) done(part); return other; };

// ---- a finger ----
/** Where the value stands: the output, or the digits of a number. Read when a finger comes down: nothing of it moves while the finger is there. */
function placeOfValue(part) {
  const input = inputOf(part), r = (named(part, 'value') ?? input).getBoundingClientRect();
  return isNumber(input) ? { left: r.left, right: r.left + r.width * 0.62, top: r.top, bottom: r.bottom } : { left: r.left, right: r.right, top: r.top - COVER, bottom: r.bottom + COVER };
}
const say = part => set(part, 'data-said', named(part, 'value')?.textContent.trim() ?? inputOf(part).value);
/** The left edge of what is seen round a part: of what cuts it, or of the window. */
function edgeOf(part) {
  for (let up = part.parentElement; up; up = up.parentElement) if (getComputedStyle(up).overflowX !== 'visible') return up.getBoundingClientRect().left;
  return 0;
}
/** A finger that covers the value gets its words beside it, until it is up: data-said, drawn by dial.css. They are at the left, for most thumbs come from the right; with no room there, at the right. */
function cover(part, f, e) {
  if (part.hasAttribute('data-said')) return;
  const { left, right, top, bottom } = f.words, over = e.pointerType !== 'mouse' && e.clientX > left && e.clientX < right && e.clientY > top && e.clientY < bottom;
  if (!over) return;
  part.toggleAttribute('data-right', (left + right) / 2 - BESIDE < edgeOf(part));
  say(part);
}
const isPlain = part => part.hasAttribute('data-plain');
const wayOf = (part, input) => {
  if (part.dataset.way === 'surface') return named(part, 'surface').getBoundingClientRect().height || WAY;
  const track = part.querySelector('[data-thumb]');
  return +part.dataset.way || (track ? named(part, 'surface').clientHeight - track.offsetHeight : 0) || (isNumber(input) ? NUMBER_WAY : WAY);
};
function lift(e, whole = true) {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  fingers.delete(e.pointerId);
  const { part } = f;
  part.removeAttribute('data-down');
  part.removeAttribute('data-fine');
  part.removeAttribute('data-said');
  part.removeAttribute('data-right');
  if (f.told) done(part);
  if (f.moved || !whole || !part.isConnected || offPart(part)) return;
  if (isPlain(part)) return; // a tap changes nothing
  // a tap: two of them give the standard value. One on a number types it
  const last = taps.get(part), now = { at: e.timeStamp, x: e.clientX, y: e.clientY };
  if (last && now.at - last.at < TWICE && Math.hypot(now.x - last.x, now.y - last.y) < NEAR) { taps.delete(part); once(part, homeOf(inputOf(part)), 'home'); }
  else taps.set(part, now);
  if (isNumber(inputOf(part)) && !isControlled(part)) type(part);
}
function type(part) {
  const input = inputOf(part);
  input.focus({ preventScroll: true });
  input.select();
}
/** What is typed counts now. Nothing typed, or no number: as it was. */
function typed(part) {
  const input = inputOf(part), text = input.value, was = before.get(part);
  if (text !== '' && +text !== was) { if (change(part, +text, 'type')) return true; }
  if (was !== undefined && input.value !== String(was)) input.value = was;
  show(part);
  return false;
}
/** The browser says that a typed number is done, on Enter and when the focus goes: the limits come before any listener of the app hears it. What changed nothing is not said. */
function typedNow(e) {
  const part = partOf(e, PART);
  if (own || !part || e.target !== inputOf(part) || !isMounted(part) || isControlled(part)) return;
  if (offPart(part) || (isNumber(e.target) && !typed(part))) e.stopImmediatePropagation();
}
/** One notch of the wheel is a step, or a fiftieth of the whole. Only the dial that has the focus: a page that scrolls past turns nothing. */
function wheel(e) {
  const part = partOf(e, PART), input = part && inputOf(part), root = part?.getRootNode();
  if (!input || e.ctrlKey || root.activeElement !== input || offPart(part) || !isMounted(part)) return;
  e.preventDefault();
  if (isTyping(part)) typed(part);
  const [min, max] = ends(input), notch = e.shiftKey ? stepOf(input) : Math.max(stepOf(input), (max - min) / 50), way = -(e.deltaY || e.deltaX) * (e.deltaMode ? 33 : 1) / 100;
  const sum = (rolled.get(part) ?? 0) + way * notch, steps = input.step === 'any' ? sum : Math.trunc(sum / stepOf(input)) * stepOf(input);
  rolled.set(part, sum - steps);
  if (steps) once(part, +input.value + steps, 'wheel');
}

define(PART, {
  strokes(part) { noThrow(part, '[data-el="surface"]'); },
  sync(part) {
    const input = inputOf(part), surface = named(part, 'surface'), label = named(part, 'label'), out = named(part, 'value');
    if (!input || !surface) return;
    if (label && !input.hasAttribute('aria-label') && !input.labels?.length) give(input, 'aria-labelledby', [label, named(part, 'unit')].filter(Boolean).map(el => idOf(el, part.getRootNode())).join(' '));
    if (out) give(out, 'aria-live', 'off'); // the input says it: not a second time
    if (!isNumber(input)) give(input, 'aria-orientation', 'vertical');
    // a wheel that may stop the scroll is heard on the surface alone, and a change on the input itself, before the app
    if (!heard.has(surface)) { heard.add(surface); surface.addEventListener('wheel', wheel, { passive: false }); }
    if (!heard.has(input)) { heard.add(input); input.addEventListener('change', typedNow, true); }
    if (isTyping(part)) return;
    before.set(part, +input.value);
    show(part);
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, PART), surface = part && named(part, 'surface');
      if (!surface?.contains(e.target) || e.button || offPart(part)) return;
      // a second finger on the same one is not heard, or takes it (data-last): then the first one is done
      const others = [...fingers].filter(([, f]) => f.part === part);
      if (others.length && !part.hasAttribute('data-last')) return;
      for (const [id, f] of others) { fingers.delete(id); if (f.told) done(part); }
      fingers.set(e.pointerId, { part, x: e.clientX, y: e.clientY, last: e.clientY, raw: null, way: 1, moved: false, told: false, words: placeOfValue(part) });
      if (!isControlled(part)) { set(part, 'data-down', ''); cover(part, fingers.get(e.pointerId), e); }
      // it has the finger until it goes up, also outside it and outside the window
      try { surface.setPointerCapture(e.pointerId); } catch { /* an event that a script made has no pointer */ }
    },
    pointermove(e) {
      const f = fingers.get(e.pointerId);
      if (!f) return;
      const { part } = f, input = inputOf(part);
      if (!e.buttons || !part.isConnected || offPart(part)) return lift(e, false);
      if (!f.moved) {
        const slop = isPlain(part) ? 0 : SLOP;
        if (Math.hypot(e.clientX - f.x, e.clientY - f.y) <= slop) return;
        if (isTyping(part)) { if (typed(part)) done(part); input.blur(); }
        Object.assign(f, { moved: true, raw: placeOf(input), way: wayOf(part, input), last: f.y + Math.max(-slop, Math.min(slop, e.clientY - f.y)) });
      }
      // far to the side, or with Shift, the same way counts a fifth. The value goes on from where it is
      const fine = !isPlain(part) && (e.shiftKey || Math.abs(e.clientX - f.x) > ASIDE);
      if (!isControlled(part)) part.toggleAttribute('data-fine', fine);
      f.raw += (f.last - e.clientY) / f.way * (fine ? FINE : 1);
      f.last = e.clientY;
      const [min, max] = ends(input), value = min + clamp(f.raw) * (max - min);
      if (change(part, value, 'hand', fine)) f.told = true;
      if (!isControlled(part)) cover(part, f, e);
    },
    pointerup: lift,
    pointercancel: e => lift(e, false),
    lostpointercapture: e => lift(e, false),
    // a tap gives it the keys, as on a range, and no mark of the focus
    mousedown(e) {
      const part = partOf(e, PART);
      if (!part || e.button || offPart(part) || !named(part, 'surface')?.contains(e.target)) return;
      e.preventDefault();
      part.removeAttribute('data-focus');
      tapped = true;
      if (!isNumber(inputOf(part))) inputOf(part).focus({ preventScroll: true });
      tapped = false;
    },
    keydown(e) {
      const part = partOf(e, PART), input = part && inputOf(part);
      if (!input || e.target !== input || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || offPart(part)) return;
      const number = isNumber(input), [min, max] = ends(input), step = stepOf(input), many = Math.max(step, (max - min) / 10);
      if (!number && !isControlled(part)) set(part, 'data-focus', '');
      // the browser says its change after this, and a form hears its Enter
      if (number && e.key === 'Enter') { setTimeout(() => { if (!isTyping(part)) return; if (typed(part)) done(part); input.select(); }); return; }
      if (number && e.key === 'Escape') { if (input.value === String(before.get(part)) && input.validity.valid) return; e.preventDefault(); input.value = before.get(part); input.select(); return; }
      const by = { ArrowUp: step, ArrowDown: -step, PageUp: many, PageDown: -many, ...!number && { ArrowRight: step, ArrowLeft: -step, Home: -Infinity, End: Infinity, Delete: 0, Backspace: 0 } }[e.key];
      if (by === undefined) return;
      e.preventDefault();
      if (number) typed(part);
      const from = +input.value;
      once(part, by === 0 ? homeOf(input) : by === Infinity ? max : by === -Infinity ? min : from + (e.shiftKey && Math.abs(by) === step ? Math.sign(by) * many : by), 'key');
      if (number) input.select();
    },
    // a screen reader sets a range itself, and says no key. What one types in a number waits for the end
    input(e) {
      const part = partOf(e, PART), input = part && inputOf(part);
      if (!input || e.target !== input || isNumber(input) || isControlled(part)) return;
      const to = +input.value, was = before.get(part);
      if (to === was) return;
      if (offPart(part) || !change(part, to, 'click')) { input.value = was; show(part); }
    },
    focusin(e) {
      const part = partOf(e, PART), input = part && inputOf(part);
      if (!input || e.target !== input) return;
      if (isNumber(input)) { before.set(part, +input.value); set(part, 'data-typing', ''); } else if (!tapped) set(part, 'data-focus', '');
    },
    focusout(e) {
      const part = partOf(e, PART), input = part && inputOf(part);
      if (!input || e.target !== input) return;
      part.removeAttribute('data-focus');
      if (!isNumber(input) || !isTyping(part)) return;
      if (!isControlled(part) && typed(part)) done(part);
      part.removeAttribute('data-typing');
    },
    // after the event: only then the input has its first value
    reset({ target }) { setTimeout(() => { for (const el of all(target, `[data-part="${PART}"]`)) sync(el); }); },
  },
});
