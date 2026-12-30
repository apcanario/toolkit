// Bloom: lines that go through stages of time, past a playhead in the middle. A tap picks the stage under the finger, and the line that is near it, or none.
// Two native ranges hold what is picked, the stage and the line, so keys and a screen reader have it; the lines are drawn from plain data.
// The part sends partchange in the task of the input. The library has no sound, no colour, no clock and no loop of frames: an app with a clock has a frame already, and says draw(part) in it.
// How it plays comes from github.com/apcanario/rdr at db0bd61, main.js:156 (the tap) and screen.js:37-78 (six stages across, the playhead in the middle, a line within 14 px).
// data-swipe="page" on the part, where it stands in a page that scrolls: a swipe that begins on it scrolls the page, and a tap counts when the finger goes up. Without it each touch is the part's, when the finger comes down.
//   import { wear, feed, draw, choose } from './instruments/bloom.js'; import { mount } from './core.js'; mount(document);
//   part.addEventListener('partchange', e => { const { stage, line } = e.detail; … });   feed(part, () => data);   wear(part, look);   in each frame: draw(part)
//   choose(part, 2, -1): the app itself picks the third stage, and no line
import { define, give, isControlled, isOff, named, partOf, send, set } from '../core.js';
import { noThrow } from '../strokes.js';
import { bareOf, redraws } from '../draw/ink.js';
import { plain } from '../draw/bloom-ink.js';
import { still } from './frames.js';

const PART = 'bloom', AXES = ['stage', 'line'];
const ACROSS = 6, EDGE = 0.08, NEAR = 14, STEP = 3; // stages in view; the free part over and under the lines, of the height; px from a line to a finger; px between two samples of a line
const looks = new WeakMap(), asks = new WeakMap(), picked = new WeakMap(), wrote = new WeakMap(); // wrote: a range -> the value that it had when the part was done with it
const NONE = { stage: -1, line: -1 };

/** The system asks for less motion, or the app does (data-still). */
export const isStill = still;
/** What is picked: { stage, line }, from 0; -1 is none. At the start, and always when the app draws the state itself, it is what the ranges say. */
export const chosenOf = part => !isControlled(part) && picked.get(part) || Object.fromEntries(AXES.map(a => [a, (named(part, a)?.value || 0) - 1]));

// ---- places: x is time, y is height ----
function geometry(data) {
  const turn = data.turn, span = ACROSS * data.length, head = data.w / 2, edge = data.h * EDGE, { w, h, low, high } = data;
  return { span, head, x: t => head + (t - turn) / span * w, time: x => turn + (x - head) / w * span, y: v => edge + (h - 2 * edge) * (high - v) / (high - low) };
}
const round = (n, of) => ((n % of) + of) % of;
/** The stage and the line at a place, in the units of w and h: { stage, line }. line -1: no line is near. */
export function hit(part, x, y) {
  const data = asks.get(part)?.(part);
  if (!data) return NONE;
  const g = geometry(data), t = g.time(x), heights = data.at(t);
  let line = -1, near = NEAR;
  for (let k = 0; k < data.lines; k++) { const far = Math.abs(g.y(heights[k]) - y); if (far < near) { near = far; line = k; } }
  return { stage: round(Math.floor(t / data.length), data.stages), line };
}

// ---- the drawing: it runs when the app says so, and at no other time ----
/** Put a drawing on a part: { frame(part, view, still, now) }. Gives back off(). With none the base draws it, or the draw.js of the theme. */
export function wear(part, look) { if (look) bareOf(part); looks.set(part, look); return () => { if (looks.get(part) === look) looks.delete(part); }; }
/** ask(part) gives the data of the app, new for each drawing and for each touch. The contract has its form. */
export function feed(part, ask) { asks.set(part, ask); }
const based = redraws((part, now) => draw(part, now));
/** Draw now. */
export function draw(part, now = performance.now()) {
  const look = looks.get(part), data = asks.get(part)?.(part);
  if (!data) return;
  if (look?.frame) look.frame(part, viewOf(part, data), still(part), now); else if (!look) based(part, PART, plain, now)?.(viewOf(part, data), still(part));
}
/** What a look draws: the places of the stages, and the lines in two halves, played and to come. */
function viewOf(part, data) {
  const { w, h, turn, length, stages, lines } = data, { span, head, x, y } = geometry(data), heights = data.at(turn), chosen = data.chosen === undefined ? chosenOf(part) : data.chosen, seen = [], past = [], next = [[head, heights]];
  for (let n = Math.floor((turn - span / 2) / length); n * length <= turn + span / 2; n++) seen.push({ n, stage: round(n, stages), from: x(n * length), to: x((n + 1) * length) });
  const count = Math.max(2, Math.ceil(w / STEP));
  for (let i = 0; i <= count; i++) { const t = turn - span / 2 + span * i / count; (t < turn ? past : next).push([x(t), data.at(t)]); }
  past.push([head, heights]);
  return { w, h, head, y, lines, heights, stages: seen, past, next, chosen: chosen && chosen.stage >= 0 ? chosen : null };
}

// ---- what is picked ----
// a range counts from 1, and 0 is none: data-none is its word, data-text its words with {value} and {max} in them
function show(part) {
  const { stage, line } = chosenOf(part), data = asks.get(part)?.(part);
  AXES.forEach((axis, i) => {
    const range = named(part, axis), value = [stage, line][i] + 1;
    if (!range) return;
    set(range, 'min', 0);
    if (data) set(range, 'max', [data.stages, data.lines][i]);
    if (range.value !== String(value)) range.value = value;
    wrote.set(range, range.value);
    const words = value ? range.dataset.text?.replace('{value}', range.value).replace('{max}', range.max) : range.dataset.none;
    if (words) set(range, 'aria-valuetext', words); else range.removeAttribute('aria-valuetext');
  });
  // a line is of a stage: with no stage there is no line to pick
  const line_ = named(part, 'line');
  if (line_ && line_.disabled !== stage < 0) line_.disabled = stage < 0;
  stop(part);
}
/** One tab stop: the range that had the focus last. */
function stop(part, to = AXES.map(a => named(part, a)).find(r => r?.getAttribute('tabindex') === '0' && !r.disabled) ?? named(part, 'stage')) {
  for (const a of AXES) { const range = named(part, a); if (range) set(range, 'tabindex', range === to ? 0 : -1); }
}
/** The app picks, or nothing with -1: it is shown, and no event is sent. The app calls it too when it has more stages or fewer. */
export function choose(part, stage = -1, line = -1) {
  if (isControlled(part)) return;
  const data = asks.get(part)?.(part) ?? { stages: Infinity, lines: Infinity };
  picked.set(part, stage < 0 ? NONE : { stage: Math.min(stage, data.stages - 1), line: Math.min(line, data.lines - 1) });
  show(part);
}
function tell(part, { stage, line }, by, item) {
  if (isOff(part)) return show(part);
  const to = stage < 0 ? NONE : { stage, line };
  if (send(part, { ...to, by, item })) choose(part, to.stage, to.line);
  else if (!isControlled(part)) show(part); // a range that a screen reader moved goes back
}

// ---- in a page that scrolls: the browser says what is a tap, with a click. It sends none for a swipe, for two fingers and for the finger that stops a page that still runs ----
const SLOP = 15; // px that a mouse may move in a tap: it gets its click after a drag too
const came = new WeakMap(); // part -> where the finger came down
const isPage = part => part.dataset.swipe === 'page';
// WebKit gives a click for a tap only where an element listens for one, and the listeners of the library are on the document: so the surface listens too, and does nothing
const listens = part => named(part, 'surface')?.addEventListener('click', nothing), nothing = () => {};
const onSurface = (part, e) => !!part && !e.button && !!named(part, 'surface')?.contains(e.target);
const isTap = (part, e) => { const from = came.get(part); came.delete(part); return isPage(part) && onSurface(part, e) && !!from && Math.hypot(e.clientX - from.x, e.clientY - from.y) <= SLOP; };

const axisOf = (e, part) => part && AXES.find(a => e.target === named(part, a));
function touch(part, e) {
  if (!asks.has(part)) return;
  const surface = named(part, 'surface'), r = surface.getBoundingClientRect();
  tell(part, hit(part, e.clientX - r.left, e.clientY - r.top), 'hand', surface);
}
define(PART, {
  // a finger that scrolls the page is not held. An app can write data-swipe later, so the selector asks for it too
  strokes(part) { if (isPage(part)) listens(part); else noThrow(part, '[data-part="bloom"]:not([data-swipe="page"]) [data-el="surface"]'); },
  sync(part) {
    give(part, 'role', 'group');
    // at the start the ranges say it, and later too when the app has written into one, as a framework does with its state
    if (!picked.has(part) || AXES.some(a => { const range = named(part, a); return range && wrote.has(range) && wrote.get(range) !== range.value; })) { picked.delete(part); const now = chosenOf(part); picked.set(part, now.stage < 0 ? NONE : now); }
    show(part);
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, PART);
      if (!onSurface(part, e)) return;
      if (isPage(part)) { came.set(part, { x: e.clientX, y: e.clientY }); listens(part); } else touch(part, e);
    },
    click(e) { const part = partOf(e, PART); if (part && isTap(part, e)) touch(part, e); },
    keydown(e) {
      const part = partOf(e, PART), axis = axisOf(e, part);
      if (!axis || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isOff(part)) return;
      // time goes to the right and height goes up, so each pair of arrows has its own range
      const way = { ArrowRight: ['stage', 1], ArrowLeft: ['stage', -1], ArrowUp: ['line', 1], ArrowDown: ['line', -1], Home: [axis, -Infinity], End: [axis, Infinity] }[e.key];
      if (!way) return;
      e.preventDefault();
      const [a, by] = way, now = chosenOf(part), last = named(part, a).max - 1, to = Math.min(last, Math.max(-1, now[a] + by));
      if (a === 'line' && now.stage < 0 || to === now[a]) return;
      tell(part, { ...now, [a]: to }, 'key', named(part, a));
      if (e.target !== named(part, a)) named(part, a).focus({ preventScroll: true }); // the range that moves says its name and its value
    },
    // a screen reader sets the range itself, and says no key
    input(e) { const part = partOf(e, PART), axis = axisOf(e, part); if (axis) tell(part, { ...chosenOf(part), [axis]: e.target.value - 1 }, 'click', e.target); },
    focusin(e) { const part = partOf(e, PART), axis = axisOf(e, part); if (axis && !isControlled(part)) stop(part, e.target); },
  },
});
