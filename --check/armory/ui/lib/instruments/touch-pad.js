// Touch pad: one finger or several drag for two values. Each axis is a native range with its name, so keys and a screen reader have it; a look draws the pad, on
// elements or on a canvas under them. The part sends partchange for each move in the task of the input. The library has no sound, no colour and no words.
// With lanes (data-el="lane", low to high) it is a harmony pad too: a finger is in the lane that is under it, and the keys go from lane to lane.
// Where the surface, the lanes and the keys are is of the library (touch-pad.css), the same in each look: a hand that knows one look plays them all. A look decides the material, the line, the
// letters, the light, and how a finger shows. What the two apps do differently is a setting of the app: data-release, the number of fingers, the lanes.
// How it plays comes from two apps. github.com/apcanario/rdr at 95e9adf, index.html:261-288: four fingers, each with the first free number, a value at the edge when
// a finger leaves the pad, the nearest note. github.com/apcanario/groovebox at 807c215: src/ui/components.tsx:259 (one finger, the value stays) and
// src/ui/harmony.tsx:53, harmonyPad.ts (lanes; a finger that is held keeps its height when the chord changes; a finger on a pad that goes away is up).
//   import './instruments/touch-pad.js'; import { mount } from './core.js'; mount(document);
//   part.addEventListener('partchange', e => { const { phase, x, y, finger, lane } = e.detail; … });   place(part, x, y): a value of the app itself
import { all, define, give, idOf, isControlled, isOff, named, partOf, send, set, write } from '../core.js';
import { noThrow } from '../strokes.js';
import { drawnBy } from '../draw/ink.js';
import { drawings, still } from './frames.js';

const PART = 'touch-pad', AXES = ['x', 'y'], SPOKEN = 400; // ms that a change of a screen reader holds the pad
const fingers = new Map(), codes = new Set(), lanes = new WeakMap(); // pointerId, or KEYS -> finger; keys that are down; part -> its lanes as last seen
const KEYS = 'keys', ROOTS = Symbol.for('toolkit.lib.roots');
let spoken = 0, turns = 0, tapped = false, watch = 0;

/** The system asks for less motion, or the app does (data-still). */
export const isStill = still;
export const lanesOf = part => all(part, '[data-el="lane"]');
/** The fingers that are on a part now: { slot, x, y, lane, by, since, turn }, x and y 0 to 1 from the left and from the foot. The one with the highest turn moved last: the values are its. */
export const fingersOf = part => [...fingers.values()].filter(f => f.part === part).sort((a, b) => a.slot - b.slot);
const clamp = v => Math.min(1, Math.max(0, v));
const property = (el, name, value) => { if (el.style.getPropertyValue(name) !== String(value)) el.style.setProperty(name, value); };
const offPart = part => isOff(part) || AXES.some(a => !named(part, a) || isOff(named(part, a)));

// ---- values: a range has them, and a place is 0 to 1 of it ----
const ends = range => [+(range.min || 0), +(range.max || 100)];
const placeOf = (range, value = range.value) => { const [min, max] = ends(range); return max > min ? clamp((value - min) / (max - min)) : 0; };
const stepOf = range => { const [min, max] = ends(range); return range.step === 'any' ? (max - min) / 100 : +(range.step || 1); };
function valueAt(range, at) {
  const [min, max] = ends(range), v = min + at * (max - min);
  return range.step === 'any' ? v : Math.min(max, +(min + Math.round((v - min) / stepOf(range)) * stepOf(range)).toFixed(6));
}
const homeOf = range => placeOf(range, range.getAttribute('value') ?? (ends(range)[0] + ends(range)[1]) / 2);

// ---- lanes: the box is the one that the look has; beside each box the nearest one counts ----
// their places: from the foot up, one that fits the chord as high as three others; with data-at each goes halfway to the next
const WIDE = 3;
function places(range, list) {
  const at = list.map(l => l.dataset.at === undefined ? null : placeOf(range, l.dataset.at)), own = !at.includes(null), all = list.reduce((n, l) => n + (l.hasAttribute('data-wide') ? WIDE : 1), 0);
  let from = 0;
  list.forEach((lane, i) => {
    const to = i === list.length - 1 ? 1 : own ? (at[i] + at[i + 1]) / 2 : from + (lane.hasAttribute('data-wide') ? WIDE : 1) / all;
    property(lane, '--from', +from.toFixed(5)); property(lane, '--share', +(to - from).toFixed(5));
    if (own) property(lane, '--at', at[i]);
    from = to;
  });
}
const laneValue = lane => lane?.dataset.value ?? lane?.textContent.trim();
function laneAt(part, at) {
  const r = named(part, 'surface').getBoundingClientRect(), y = r.bottom - at * r.height;
  let best = null, far = Infinity;
  for (const lane of lanesOf(part)) {
    const b = lane.getBoundingClientRect(), d = Math.max(b.top - y, y - b.bottom, 0);
    if (d < far) { best = lane; far = d; }
  }
  return best;
}
// the place of a lane for the keys: its note, or its middle
const middleOf = (part, lane) => { if (lane.dataset.at !== undefined) return placeOf(named(part, 'y'), lane.dataset.at); const r = named(part, 'surface').getBoundingClientRect(), b = lane.getBoundingClientRect(); return clamp((r.bottom - (b.top + b.bottom) / 2) / r.height); };

// ---- the drawing of a look: { move(part, finger, detail, still), frame(part, fingers, still, now) }, both optional ----
// frame() is asked for one time when it is put on, at each new size and each change of the part, in each frame while a finger is down, and as long as it gives back
// true: something still goes to its place. At rest nothing runs.
const { paint, wear: dress, begin, lookOf } = drawings((part, on, now) => { const down = fingersOf(part); return on.look.frame(part, down, isStill(part), now) || down.length; }, part => drawnBy(part, named(part, 'lane') ? 'harmony-pad' : 'touch-pad', undefined, () => paint(part)));
/** Put a drawing on a part. Gives back off(). With none the CSS of the base draws all of it, or the draw.js of the theme. */
export const wear = dress;

// ---- what is shown ----
/** The words and --x, --y of the values that the ranges have. */
function words(part, lane) {
  for (const a of AXES) {
    const range = named(part, a), text = range.dataset.text?.replace('{value}', range.value), said = a === 'y' && lane ? lane.textContent.trim() : text;
    property(part, `--${a}`, placeOf(range));
    write(named(part, `${a}-value`), said ?? range.value);
    if (said) set(range, 'aria-valuetext', said); else range.removeAttribute('aria-valuetext');
  }
  const seen = lanes.get(part);
  if (seen) seen.said = null; // the next sync() looks again: a reset can put the same values in as it saw last
}
// the lane that the keys are in, while they are: the one that Enter would play
function choose(part) {
  const on = part.hasAttribute('data-focus') ? laneAt(part, placeOf(named(part, 'y'))) : null;
  for (const lane of lanesOf(part)) lane.toggleAttribute('data-chosen', lane === on);
}
/** The mark of the focus: an axis, or none. */
function mark(part, axis) {
  if (axis) set(part, 'data-focus', axis); else part.removeAttribute('data-focus');
  choose(part);
  paint(part);
}
function show(part, by) {
  const down = fingersOf(part), hit = new Set(down.map(f => f.lane)), marks = all(part, '[data-el="finger"]');
  marks.forEach((el, slot) => {
    const f = down.find(d => d.slot === slot);
    if (f) for (const a of AXES) property(el, `--${a}`, f[a]);
    el.toggleAttribute('data-down', !!f);
  });
  part.toggleAttribute('data-down', !!down.length);
  choose(part);
  if (by === 'app') hit.add(laneAt(part, placeOf(named(part, 'y')))), set(part, 'data-hit', 'app');
  else if (down.length) set(part, 'data-hit', 'hand'); else part.removeAttribute('data-hit');
  for (const lane of lanesOf(part)) if (hit.has(lane)) set(lane, 'data-hit', by === 'app' ? 'app' : 'hand'); else lane.removeAttribute('data-hit');
  paint(part);
}
const put = (part, places) => { for (const a of AXES) named(part, a).value = valueAt(named(part, a), places[a]); };

// ---- a finger ----
function tell(finger, phase, by, to) {
  const { part, slot } = finger, lane = laneAt(part, to.y), x = valueAt(named(part, 'x'), to.x), y = valueAt(named(part, 'y'), to.y);
  // crossed: the finger is in another lane than at its last event
  const detail = { phase, finger: slot, x, y, at: { ...to }, lane: laneValue(lane), crossed: !!lane && lane !== finger.lane, by, item: lane };
  if (!send(part, detail) && !isControlled(part)) return false;
  Object.assign(finger, to, { lane, by, turn: ++turns });
  if (isControlled(part)) return true;
  put(part, to);
  words(part, lane);
  show(part);
  lookOf(part)?.move?.(part, finger, detail, isStill(part));
  return true;
}
function down(id, part, by, to) {
  const taken = fingersOf(part).map(f => f.slot), slot = all(part, '[data-el="finger"]').findIndex((_, i) => !taken.includes(i));
  // all fingers of the pad are down: one more is not heard
  if (slot < 0 && (taken.length || all(part, '[data-el="finger"]').length)) return false;
  const finger = { part, id, slot: Math.max(0, slot), since: performance.now(), lane: null };
  fingers.set(id, finger);
  watch ||= requestAnimationFrame(gone);
  if (tell(finger, 'down', by, to)) return true;
  fingers.delete(id);
  return false;
}
function up(id) {
  const finger = fingers.get(id);
  if (!finger) return;
  fingers.delete(id);
  // the values are those of a finger that is still down, the one that moved last
  const { part, slot, lane, by } = finger, left = fingersOf(part).sort((a, b) => b.turn - a.turn)[0], home = part.dataset.release === 'home' && !left;
  const to = home ? { x: homeOf(named(part, 'x')), y: homeOf(named(part, 'y')) } : { x: (left ?? finger).x, y: (left ?? finger).y };
  const detail = { phase: 'up', finger: slot, x: valueAt(named(part, 'x'), to.x), y: valueAt(named(part, 'y'), to.y), at: to, lane: laneValue(lane), crossed: false, by, item: lane };
  const go = send(part, detail);
  if (isControlled(part)) return;
  if (go && (home || left)) { put(part, to); words(part, lanesOf(part).length ? laneAt(part, to.y) : null); }
  show(part);
  lookOf(part)?.move?.(part, finger, detail, isStill(part));
}
/** A pad that is taken out under a finger: the browser says nothing of it before the next move. So it is looked for in each frame, while a finger is down. After stop() of mount() nobody hears the finger: then it is up too. */
function gone() {
  watch = 0;
  for (const [id, { part }] of fingers) if (!globalThis[ROOTS].has(part.getRootNode()) || !part.isConnected) id === KEYS ? letGo() : up(id);
  if (fingers.size) watch = requestAnimationFrame(gone);
}
/** A value of the app itself: it is drawn, and no event is sent. While a hand is on the pad the hand has it. place(part): the app is done. */
export function place(part, x, y) {
  if (fingersOf(part).length) return;
  if (x === undefined) return show(part);
  named(part, 'x').value = x; named(part, 'y').value = y;
  words(part, laneAt(part, placeOf(named(part, 'y'))));
  show(part, 'app');
}

const under = e => {
  const r = named(partOf(e, PART), 'surface').getBoundingClientRect();
  return { x: clamp((e.clientX - r.left) / r.width), y: clamp(1 - (e.clientY - r.top) / r.height) };
};
const whereNow = part => fingers.get(KEYS)?.part === part ? { x: fingers.get(KEYS).x, y: fingers.get(KEYS).y } : { x: placeOf(named(part, 'x')), y: placeOf(named(part, 'y')) };
const byKeys = (part, by, to) => fingers.get(KEYS)?.part === part ? tell(fingers.get(KEYS), 'move', by, to) : (up(KEYS), down(KEYS, part, by, to));
function letGo() { clearTimeout(spoken); codes.clear(); up(KEYS); }
const lift = e => up(e.pointerId);
const axisOf = (e, part) => part && AXES.find(a => e.target === named(part, a));

define(PART, {
  strokes(part) { noThrow(part, '[data-el="surface"]'); },
  sync(part) {
    const ranges = AXES.map(a => named(part, a)), root = part.getRootNode();
    if (!named(part, 'surface') || ranges.includes(null)) return;
    begin(part);
    give(part, 'role', 'group');
    ranges.forEach((range, i) => {
      const label = named(part, `${AXES[i]}-label`);
      if (label && !range.hasAttribute('aria-label')) give(range, 'aria-labelledby', idOf(label, root));
      const out = named(part, `${AXES[i]}-value`);
      if (out) give(out, 'aria-live', 'off'); // the range says it: not a second time
    });
    give(ranges[1], 'aria-orientation', 'vertical');
    // one tab stop: the axis that had the focus last
    if (!ranges.some(r => r.getAttribute('tabindex') === '0') || ranges.every(r => r.getAttribute('tabindex') === '0')) ranges.forEach((r, i) => set(r, 'tabindex', i ? -1 : 0));
    const now = lanesOf(part), was = lanes.get(part), fresh = now.map(l => `${laneValue(l)} ${l.textContent} ${l.hasAttribute('data-wide')} ${l.dataset.at}`).join('|');
    // where the lanes are is a question that costs a layout. It is asked only when the lanes, a range or its words are other ones: not when a look puts the same parts in new places
    const said = () => ranges.map(r => [r.value, r.min, r.max, r.dataset.text, r.getAttribute('aria-valuetext')].join(' ')).join('|');
    if (was?.fresh === fresh && was.list.every((l, i) => l === now[i])) {
      if (was.said !== said() && !fingersOf(part).length) { words(part, now.length ? laneAt(part, placeOf(ranges[1])) : null); was.said = said(); }
      return;
    }
    lanes.set(part, { fresh, list: now });
    places(ranges[1], now);
    // the lanes are new. A finger that is held keeps its height, and is told the lane that it is in now
    const held = fingersOf(part);
    if (was && !offPart(part)) for (const f of held) { const lane = laneAt(part, f.y); if (laneValue(lane) !== laneValue(f.lane) || !f.lane) tell(f, 'move', 'app', { x: f.x, y: f.y }); else f.lane = lane; }
    if (!held.length) words(part, now.length ? laneAt(part, placeOf(ranges[1])) : null);
    show(part, !held.length && part.dataset.hit === 'app' ? 'app' : undefined);
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, PART), surface = part && named(part, 'surface');
      if (!surface?.contains(e.target) || e.button || offPart(part)) return;
      if (fingers.has(e.pointerId)) up(e.pointerId);
      if (!down(e.pointerId, part, 'hand', under(e))) return;
      // the pad has the finger until it goes up, also outside it and outside the window
      try { surface.setPointerCapture(e.pointerId); } catch { /* an event that a script made has no pointer */ }
    },
    pointermove(e) {
      const finger = fingers.get(e.pointerId);
      if (!finger) return;
      if (!e.buttons || !finger.part.isConnected) return lift(e);
      const r = named(finger.part, 'surface').getBoundingClientRect();
      tell(finger, 'move', 'hand', { x: clamp((e.clientX - r.left) / r.width), y: clamp(1 - (e.clientY - r.top) / r.height) });
    },
    pointerup: lift,
    pointercancel: lift,
    lostpointercapture: lift,
    // a tap on the pad gives it the keys, as on a range
    mousedown(e) {
      const part = partOf(e, PART);
      if (!part || e.button || offPart(part) || !named(part, 'surface')?.contains(e.target)) return;
      e.preventDefault();
      mark(part);
      tapped = true;
      AXES.map(a => named(part, a)).find(r => r.tabIndex === 0)?.focus({ preventScroll: true });
      tapped = false;
    },
    keydown(e) {
      const part = partOf(e, PART), axis = axisOf(e, part);
      if (!axis || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || offPart(part)) return;
      const to = whereNow(part), ways = { ArrowRight: ['x', 1], ArrowLeft: ['x', -1], ArrowUp: ['y', 1], ArrowDown: ['y', -1], PageUp: [axis, 10], PageDown: [axis, -10], Home: [axis, -Infinity], End: [axis, Infinity] }[e.key];
      mark(part, axis);
      if (!ways && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (ways) {
        const [a, by] = ways, range = named(part, a), list = lanesOf(part), [min, max] = ends(range);
        // up and down go from lane to lane; without lanes, and from left to right, a step of the range, or a tenth of it
        if (a === 'y' && list.length) {
          const heights = list.map(l => middleOf(part, l)).sort((p, q) => p - q), at = heights.indexOf(middleOf(part, laneAt(part, to.y)));
          to.y = heights[Math.min(heights.length - 1, Math.max(0, at + (Math.abs(by) === 10 ? Math.sign(by) * 3 : by)))];
        } else if (Math.abs(by) === Infinity) to[a] = by > 0 ? 1 : 0;
        else to[a] = clamp(to[a] + (Math.abs(by) === 10 || e.shiftKey ? Math.sign(by) * Math.max(0.1, stepOf(range) / (max - min)) : by * stepOf(range) / (max - min)));
        if (range !== e.target) range.focus({ preventScroll: true }); // the axis that moves says its name and its value
      } else if (e.repeat || codes.has(e.code)) return;
      clearTimeout(spoken);
      // a key that is held is a finger that is held
      if (byKeys(part, 'key', to)) codes.add(e.code);
    },
    keyup(e) { if (!codes.delete(e.code)) return; e.preventDefault(); if (!codes.size) letGo(); },
    // a screen reader sets the range itself, and says no key: a short touch
    input(e) {
      const part = partOf(e, PART), axis = axisOf(e, part);
      if (!axis || isControlled(part)) return;
      const range = e.target, was = whereNow(part), old = part.style.getPropertyValue(`--${axis}`), to = { ...was, [axis]: placeOf(range) };
      if (offPart(part) || !byKeys(part, 'click', to)) { range.value = valueAt(range, +old); return; }
      clearTimeout(spoken);
      spoken = setTimeout(() => { if (!codes.size) letGo(); }, SPOKEN); // a key that is held has the finger until it goes up
    },
    focusin(e) { const part = partOf(e, PART), axis = axisOf(e, part); if (!axis) return; for (const a of AXES) set(named(part, a), 'tabindex', a === axis ? 0 : -1); if (!tapped) mark(part, axis); },
    // a key that is held when the focus goes says no keyup here
    focusout(e) { const part = partOf(e, PART); if (!part || part.contains(e.relatedTarget)) return; mark(part); if (fingers.get(KEYS)?.part === part) letGo(); },
  },
});
