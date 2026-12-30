// Handpan: struck fields. Each field is a native button; a look draws them, or draws on a canvas under them. The part sends partchange with
// { value, strength, at, by, item } in the task of the input, and the app makes the sound. The library has no sound, no colour and no note.
// How it plays comes from esc (github.com/apcanario/esc at 93614ef, engine/main.js, buildPan(), flash() and the listeners of `down`): a touch hits at .8 on the
// way down, a finger that slides hits the next field at .75, and it does not hit one field two times in a row.
//   import './instruments/handpan.js'; import { mount } from './core.js'; mount(document);
//   part.addEventListener('partchange', e => sound(e.detail.value, e.detail.strength));   play(part, value, strength): a note of the app itself
import { all, define, give, isOff, partOf, rove, send, set } from '../core.js';
import { noThrow } from '../strokes.js';
import { drawnBy } from '../draw/ink.js';
import { plain } from '../draw/handpan-ink.js';
import { drawings, still } from './frames.js';

const FIELDS = '[data-el="field"]', HAND = 0.8, SLIDE = 0.75, RING = 1.4;
const fingers = new Map(), keys = new Map(); // what is down now: pointerId -> { part, last, over }, code -> field
const notes = new WeakMap(), taps = new WeakMap(); // field -> its last hit; field -> the time of its last touch

export const fieldsOf = part => all(part, FIELDS);
/** The system asks for less motion, or the app does (data-still). */
export const isStill = still;
// how long a hit is seen, in seconds. It is of the look and the app's sound can be longer
const ringOf = part => +part.dataset.ring || RING;
const property = (el, name, value) => { if (el.style.getPropertyValue(name) !== String(value)) el.style.setProperty(name, value); };
/** 1 to 0 over the time of the ring, fast at first as struck steel is, times the strength. */
export const levelOf = (note, now, ring) => note ? note.strength * Math.max(0, 1 - Math.max(0, now - note.time) / 1000 / ring) ** 2 : 0;

// ---- the drawing of a look: { hit(field, note, still), frame(part, fields, still) }, both optional ----
// frame() is asked for one time when it is put on, at each new size, at each change of the fields, and in each frame while a field sounds. At rest nothing runs.
// It gives back false when it cannot draw yet: then it is asked again.
const { paint, wear: dress, begin, lookOf } = drawings((part, on, now) => {
  const ring = ringOf(part), fields = fieldsOf(part).map(el => ({ el, note: notes.get(el), level: levelOf(notes.get(el), now, ring), down: el.hasAttribute('data-down') }));
  // false: the look has no colours or no picture yet, and asks for the next frame. After a second it is left
  on.late = on.look.frame(part, fields, isStill(part), now) === false ? (on.late ?? 0) + 1 : 0;
  return fields.some(f => f.level > 0) || on.late && on.late < 60;
}, part => { const look = drawnBy(part, 'handpan', plain, () => paint(part)); if (look) pan(part); return look; });
/** The pan under the fields holds a finger, so that a slide can begin between two of them. A look by hand has one in its markup. */
function pan(part) { if (part.querySelector(':scope > [data-pan]')) return; const el = document.createElement('i'); el.dataset.pan = ''; el.setAttribute('aria-hidden', 'true'); part.prepend(el); }
/** Put a drawing on a part. Gives back off(). With none the base draws the hits, or the draw.js of the theme. */
export const wear = dress;

// ---- a hit ----
function show(part, field, note) {
  clearTimeout(notes.get(field)?.end);
  notes.set(field, note);
  note.time = performance.now();
  note.end = setTimeout(() => { field.removeAttribute('data-hit'); paint(part); }, ringOf(part) * 1000);
  set(field, 'data-hit', note.by === 'app' ? 'app' : 'hand');
  property(field, '--strength', note.strength);
  lookOf(part)?.hit?.(field, note, isStill(part));
  paint(part);
}
const valueOf = field => field.getAttribute('value') ?? field.textContent.trim();
/** A note that the app plays: it is drawn and no event is sent. value: of a field, or the field itself. */
export function play(part, value, strength = HAND) {
  const field = value?.nodeType ? value : fieldsOf(part).find(f => valueOf(f) === String(value));
  if (field) show(part, field, { strength, at: { x: 0, y: 0 }, by: 'app' });
}
const clamp = v => Math.min(1, Math.max(-1, v));
function strike(part, field, by, strength, e) {
  if (isOff(field)) return;
  const r = field.getBoundingClientRect();
  // the place in the field: -1 to 1 from its centre, x to the right and y down. A key and a screen reader hit the centre
  const at = e ? { x: clamp((e.clientX - r.left) / r.width * 2 - 1), y: clamp((e.clientY - r.top) / r.height * 2 - 1) } : { x: 0, y: 0 };
  if (send(part, { value: valueOf(field), strength, at, by, item: field })) show(part, field, { strength, at, by });
}
const press = (part, field, on) => { if (field && field.toggleAttribute('data-down', on) === on) paint(part); };
const isDown = field => [...fingers.values()].some(f => f.over === field) || [...keys.values()].includes(field);
function over(finger, field) {
  const was = finger.over;
  finger.over = field;
  if (was && was !== field && !isDown(was)) press(finger.part, was, false);
  if (field && !isOff(field)) press(finger.part, field, true);
}
function lift(e) {
  const finger = fingers.get(e.pointerId);
  if (!finger) return;
  // the click that comes after this touch is not a second hit. After a slide no click comes to the field
  if (finger.over && e.type === 'pointerup') taps.set(finger.over, e.timeStamp);
  fingers.delete(e.pointerId);
  over(finger, null);
}
function letGo(code) { const field = keys.get(code); keys.delete(code); if (field && !isDown(field)) press(field.closest('[data-part]'), field, false); }

define('handpan', {
  strokes(part) { noThrow(part, '[data-el="field"], [data-pan]'); },
  sync(part) {
    begin(part);
    const fields = fieldsOf(part), ring = fields.filter(f => !f.hasAttribute('data-centre'));
    give(part, 'role', 'group');
    rove(fields, fields.find(f => f.getAttribute('tabindex') === '0'));
    property(part, '--fields', fields.length);
    // low notes at the foot, left and right in turn, as on the instrument: --turn is the way round from the foot, in turns, to the right. data-turn: the app's own place
    ring.forEach((field, i) => property(field, '--turn', field.dataset.turn ?? +((Math.floor(i / 2) + 0.5) / ring.length * (i % 2 ? 1 : -1)).toFixed(5)));
    fields.forEach((field, i) => property(field, '--rank', i));
    paint(part);
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, 'handpan');
      if (!part || e.button) return;
      const field = e.target.closest(FIELDS), finger = { part, last: field, over: null };
      fingers.set(e.pointerId, finger);
      if (!field) return;
      // a pen says how hard; a finger and a mouse do not, on most devices
      strike(part, field, 'hand', e.pointerType === 'pen' && e.pressure ? 0.3 + 0.7 * e.pressure : HAND, e);
      over(finger, field);
    },
    pointermove(e, root) {
      const finger = fingers.get(e.pointerId);
      if (!finger) return;
      if (!e.buttons) return lift(e); // the mouse was let go outside the window
      const way = e.getCoalescedEvents?.() ?? [];
      for (const p of way.length ? way : [e]) {
        const field = root.elementFromPoint(p.clientX, p.clientY)?.closest(FIELDS) ?? null, own = field && finger.part.contains(field) ? field : null;
        if (own === finger.over) continue;
        // out to the shell and back to the same field is not a new hit
        if (own && own !== finger.last) { finger.last = own; strike(finger.part, own, 'slide', SLIDE, p); }
        over(finger, own);
      }
    },
    pointerup: lift,
    pointercancel: lift,
    // a screen reader, a switch and a script send a click and no touch before it
    click(e) {
      const part = partOf(e, 'handpan'), field = part && e.target.closest(FIELDS);
      if (!field) return;
      const last = taps.get(field);
      taps.delete(field);
      if (last === undefined || e.timeStamp - last > 700) strike(part, field, 'click', HAND);
    },
    keydown(e) {
      const part = partOf(e, 'handpan'), at = part && e.target.closest(FIELDS);
      if (!at || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const fields = fieldsOf(part), free = fields.filter(f => !isOff(f)), i = free.indexOf(at);
      const to = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: free.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); return free.at(to % free.length)?.focus(); }
      const own = e.key === 'Enter' || e.key === ' ', field = own ? at : fields.find(f => f.getAttribute('aria-keyshortcuts')?.toLowerCase() === e.key.toLowerCase());
      if (!field) return;
      e.preventDefault(); // no click after it
      if (e.repeat || keys.has(e.code)) return;
      strike(part, field, 'key', HAND);
      if (isOff(field)) return;
      keys.set(e.code, field);
      press(part, field, true);
    },
    keyup(e) { if (keys.has(e.code)) { e.preventDefault(); letGo(e.code); } },
    focusin(e) { const part = partOf(e, 'handpan'), field = part && e.target.closest(FIELDS); if (field && field.getAttribute('tabindex') !== '0') rove(fieldsOf(part), field); },
    // a key that is held when the focus goes says no keyup here
    focusout(e) { const part = partOf(e, 'handpan'); if (part && !part.contains(e.relatedTarget)) for (const code of [...keys.keys()]) letGo(code); },
  },
});
