// Bands: struck fields in a strip, one over the other, the lowest note at the foot, for a finger that slides. Each field is a native button (or an element
// of the app, which then has no keys); a look draws them. The part sends partchange with { value, strength, by, item } in the task of the input, and the
// app makes the sound. The library has no sound, no colour and no note.
// How it plays comes from esc (github.com/apcanario/esc at 070c8f4, engine/main.js, buildPan(): the slide view): a finger hits the field that it comes
// down on and each field that it comes into, at .75, and not one field two times in a row; each finger plays on its own; a finger that comes down
// between two fields plays nothing until it comes down again.
//   import './instruments/bands.js'; import { mount } from './core.js'; mount(document);
//   part.addEventListener('partchange', e => sound(e.detail.value, e.detail.strength));   play(part, value, strength): a note of the app itself
import { all, define, give, isOff, partOf, rove, send, set } from '../core.js';
import { noThrow } from '../strokes.js';

const PART = 'bands', FIELDS = '[data-el="field"]', SLIDE = 0.75, RING = 1.4;
const fingers = new Map(), keys = new Map(); // what is down now: pointerId -> { part, last, over }, code -> field
const starts = new Map(); // pointerId -> the field that it came down on, until it is up
const notes = new WeakMap(), taps = new WeakMap(), worn = new WeakMap(); // field -> its last hit; field -> the time of its last touch; part -> the drawing of a look

export const fieldsOf = part => all(part, FIELDS);
/** The system asks for less motion, or the app does (data-still). In the toolkit: `still` of frames.js. */
export const isStill = part => matchMedia('(prefers-reduced-motion: reduce)').matches || part.hasAttribute('data-still');
const ringOf = part => +part.dataset.ring || RING;
const valueOf = field => field.getAttribute('value') ?? field.dataset.value ?? field.textContent.trim();
/** Put the drawing of a look on a part: { hit(field, note, still) }. Gives back off(). */
export function wear(part, look) { worn.set(part, look); return () => { if (worn.get(part) === look) worn.delete(part); }; }

// ---- a hit ----
function show(part, field, note) {
  clearTimeout(notes.get(field)?.end);
  notes.set(field, note);
  note.end = setTimeout(() => field.removeAttribute('data-hit'), ringOf(part) * 1000);
  set(field, 'data-hit', note.by === 'app' ? 'app' : 'hand');
  if (field.style.getPropertyValue('--strength') !== String(note.strength)) field.style.setProperty('--strength', note.strength);
  worn.get(part)?.hit?.(field, note, isStill(part));
}
/** A note that the app plays: it is drawn and no event is sent. value: of a field, or the field itself. */
export function play(part, value, strength = SLIDE) {
  const field = value?.nodeType ? value : fieldsOf(part).find(f => valueOf(f) === String(value));
  if (field) show(part, field, { strength, by: 'app' });
}
function strike(part, field, by) {
  if (isOff(field)) return;
  if (send(part, { value: valueOf(field), strength: SLIDE, by, item: field })) show(part, field, { strength: SLIDE, by });
}
const isDown = field => [...fingers.values()].some(f => f.over === field) || [...keys.values()].includes(field);
const press = (field, on) => { if (field) field.toggleAttribute('data-down', on); };
function over(finger, field) {
  const was = finger.over;
  finger.over = field;
  if (was && was !== field && !isDown(was)) press(was, false);
  if (field && !isOff(field)) press(field, true);
}
// the field of this part under a point
const fieldAt = (part, e, root) => { const field = root.elementFromPoint(e.clientX, e.clientY)?.closest(FIELDS) ?? null; return field && part.contains(field) ? field : null; };
function lift(e, root) {
  const finger = fingers.get(e.pointerId);
  if (!finger) return;
  fingers.delete(e.pointerId);
  over(finger, null);
}
function letGo(code) { const field = keys.get(code); keys.delete(code); if (field && !isDown(field)) press(field, false); }

define(PART, {
  strokes(part) { noThrow(part, `[data-part="${PART}"]`); },
  sync(part) {
    const fields = fieldsOf(part);
    give(part, 'role', 'group');
    rove(fields, fields.find(f => f.getAttribute('tabindex') === '0'));
    if (part.style.getPropertyValue('--fields') !== String(fields.length)) part.style.setProperty('--fields', fields.length);
  },
  on: {
    pointerdown(e, root) {
      const part = partOf(e, PART);
      if (!part) return;
      // the strip is played: the touch selects nothing and moves no focus
      e.preventDefault();
      const field = fieldAt(part, e, root);
      if (!field) return;
      const finger = { part, last: field, over: null };
      fingers.set(e.pointerId, finger);
      starts.set(e.pointerId, field);
      taps.set(field, e.timeStamp);
      strike(part, field, 'hand');
      over(finger, field);
    },
    pointermove(e, root) {
      const finger = fingers.get(e.pointerId);
      if (!finger) return;
      // a mouse that went out of the strip with its button down: its stroke is over. A finger is held by the field that it came down on
      if (!finger.part.contains(e.target)) return lift(e, root);
      const field = fieldAt(finger.part, e, root);
      if (field === finger.over) return;
      // out to the gap and back to the same field is not a new hit
      if (field && field !== finger.last) { finger.last = field; strike(finger.part, field, 'slide'); }
      over(finger, field);
    },
    // the click that comes after a touch is not a second hit: it goes to the field that the finger came down on, also after a slide and a long hold
    pointerup(e, root) { const first = starts.get(e.pointerId); if (first) taps.set(first, e.timeStamp); if (fingers.get(e.pointerId)?.over) taps.set(fingers.get(e.pointerId).over, e.timeStamp); starts.delete(e.pointerId); lift(e, root); },
    pointercancel(e, root) { starts.delete(e.pointerId); lift(e, root); },
    // a screen reader, a switch and a script send a click and no touch before it
    click(e) {
      const part = partOf(e, PART), field = part && e.target.closest(FIELDS);
      // only a button is reached by them. A field that is another element gets a click from each touch, and says nothing here
      if (!field || !field.matches('button')) return;
      const last = taps.get(field);
      taps.delete(field);
      if (last === undefined || e.timeStamp - last > 700) strike(part, field, 'click');
    },
    keydown(e) {
      const part = partOf(e, PART), at = part && e.target.closest(FIELDS);
      if (!at || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      // the fields stand high to low: up is the one before
      const fields = fieldsOf(part), free = fields.filter(f => !isOff(f)), i = free.indexOf(at);
      const to = { ArrowUp: i - 1, ArrowRight: i - 1, ArrowDown: i + 1, ArrowLeft: i + 1, Home: free.length - 1, End: 0 }[e.key];
      if (to !== undefined) { e.preventDefault(); return free.at(to % free.length)?.focus(); }
      const own = e.key === 'Enter' || e.key === ' ', field = own ? at : fields.find(f => f.getAttribute('aria-keyshortcuts')?.toLowerCase() === e.key.toLowerCase());
      if (!field) return;
      e.preventDefault(); // no click after it
      if (e.repeat || keys.has(e.code)) return;
      strike(part, field, 'key');
      if (isOff(field)) return;
      keys.set(e.code, field);
      press(field, true);
    },
    keyup(e) { if (keys.has(e.code)) { e.preventDefault(); letGo(e.code); } },
    focusin(e) { const part = partOf(e, PART), field = part && e.target.closest(FIELDS); if (field && !part.hasAttribute('data-controlled') && field.getAttribute('tabindex') !== '0') rove(fieldsOf(part), field); },
    focusout(e) { const part = partOf(e, PART); if (part && !part.contains(e.relatedTarget)) for (const code of [...keys.keys()]) letGo(code); },
  },
});
