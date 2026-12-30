// Radar: rings that turn past marks on the rim. Each mark is a native button that is on or off, so keys and a screen reader have it; the rings, the dots and the hits are drawn from plain data.
// The part sends partchange in the task of the input. The library has no sound, no colour, no clock and no loop of frames: an app with a clock has a frame already, and says draw(part) in it.
// How it plays comes from github.com/apcanario/rdr at db0bd61, main.js:153 (a tap takes the nearest mark, and nothing in the middle) and screen.js:91-140 (the places; a hit that dies with its note).
// data-swipe="page" on the part, where it stands in a page that scrolls: a swipe that begins on it scrolls the page, and a tap counts when the finger goes up. Without it each touch is the part's, when the finger comes down.
//   import { wear, feed, draw } from './instruments/radar.js'; import { mount } from './core.js'; mount(document);
//   part.addEventListener('partchange', e => { hits[e.detail.index] = e.detail.on; });   feed(part, () => data);   wear(part, look);   in each frame: draw(part)
import { all, define, give, isControlled, isOff, named, partOf, rove, send, set } from '../core.js';
import { noThrow } from '../strokes.js';
import { bareOf, redraws } from '../draw/ink.js';
import { plain } from '../draw/radar-ink.js';
import { still } from './frames.js';

const PART = 'radar', MARK = '[data-el="mark"]';
const RADIUS = 0.4, MIDDLE = 0.3; // of the smaller side: the outer ring; the middle, in which a tap does nothing
const looks = new WeakMap(), asks = new WeakMap();
const property = (el, name, value) => { if (el.style.getPropertyValue(name) !== String(value)) el.style.setProperty(name, value); };
const isOn = mark => mark.getAttribute('aria-pressed') === 'true';
const wrap = v => ((v % 1) + 1) % 1;

/** The system asks for less motion, or the app does (data-still). */
export const isStill = still;
/** The marks, from the top round to the right. */
export const marksOf = part => all(part, MARK);

// ---- the drawing: it runs when the app says so, and at no other time ----
/** Put a drawing on a part: { frame(part, view, still, now) }. Gives back off(). With none the base draws it, or the draw.js of the theme. */
export function wear(part, look) { if (look) bareOf(part); looks.set(part, look); return () => { if (looks.get(part) === look) looks.delete(part); }; }
/** ask(part) gives the data of the app, new for each drawing. The contract has its form. */
export function feed(part, ask) { asks.set(part, ask); }
const based = redraws((part, now) => draw(part, now));
/** Draw now. */
export function draw(part, now = performance.now()) {
  const look = looks.get(part), data = asks.get(part)?.(part);
  if (!data) return;
  if (look?.frame) look.frame(part, viewOf(part, data), still(part), now); else if (!look) based(part, PART, plain, now)?.(viewOf(part, data), still(part));
}
/** What a look draws: the data with its places, in the units of w and h. */
function viewOf(part, data) {
  const { w, h, rings, hits = [], time = 0, life = 1 } = data, side = Math.min(w, h), radius = side * RADIUS, rung = {}, struck = {};
  // a hit goes from 1 to 0 in the life of its note. Of more hits the brightest counts
  for (const { ring, dot, at } of hits) {
    const age = time - at;
    if (age < 0 || age >= life) continue;
    const level = 1 - age / life, one = `${ring}:${dot}`;
    rung[ring] = Math.max(rung[ring] || 0, level);
    struck[one] = Math.max(struck[one] || 0, level);
  }
  const marks = data.marks ?? marksOf(part).map(isOn);
  return { w, h, side, radius, left: (w - side) / 2, top: (h - side) / 2, centre: side / 2,
    marks: Array.from(marks, (on, i) => ({ at: i / marks.length, on: !!on })),
    rings: rings.map((dots, i) => ({ radius: radius * (i + 1) / rings.length, level: rung[i] || 0, dots: dots.map((at, j) => ({ at, level: struck[`${i}:${j}`] || 0 })) })) };
}

// ---- a mark ----
function turn(part, mark, by) {
  if (!mark || isOff(mark) || isOff(part)) return;
  const on = !isOn(mark), index = marksOf(part).indexOf(mark);
  if (send(part, { on, index, value: mark.getAttribute('value') || String(index), by, item: mark })) set(mark, 'aria-pressed', on);
}
/** The mark that a tap at this place of the window takes: the nearest one round the rim, or undefined in the middle. */
function markAt(part, e) {
  const r = named(part, 'surface').getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, marks = marksOf(part);
  if (Math.hypot(x, y) < Math.min(r.width, r.height) * MIDDLE) return undefined;
  return marks[Math.round(wrap((Math.atan2(y, x) + Math.PI / 2) / (2 * Math.PI)) * marks.length) % marks.length];
}

// ---- in a page that scrolls: the browser says what is a tap, with a click. It sends none for a swipe, for two fingers and for the finger that stops a page that still runs ----
const SLOP = 15; // px that a mouse may move in a tap: it gets its click after a drag too
const came = new WeakMap(); // part -> where the finger came down
const isPage = part => part.dataset.swipe === 'page';
// WebKit gives a click for a tap only where an element listens for one, and the listeners of the library are on the document: so the surface listens too, and does nothing
const listens = part => named(part, 'surface')?.addEventListener('click', nothing), nothing = () => {};
const onSurface = (part, e) => !!part && !e.button && !!named(part, 'surface')?.contains(e.target);
const isTap = (part, e) => { const from = came.get(part); came.delete(part); return isPage(part) && onSurface(part, e) && !!from && Math.hypot(e.clientX - from.x, e.clientY - from.y) <= SLOP; };

define(PART, {
  // a finger that scrolls the page is not held. An app can write data-swipe later, so the selector asks for it too
  strokes(part) { if (isPage(part)) listens(part); else noThrow(part, '[data-part="radar"]:not([data-swipe="page"]) [data-el="surface"]'); },
  sync(part) {
    const marks = marksOf(part);
    give(part, 'role', 'group');
    rove(marks, marks.find(m => m.getAttribute('tabindex') === '0'));
    marks.forEach((mark, i) => { give(mark, 'aria-pressed', 'false'); property(mark, '--turn', +(i / marks.length).toFixed(5)); });
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, PART);
      if (!onSurface(part, e)) return;
      if (isPage(part)) { came.set(part, { x: e.clientX, y: e.clientY }); listens(part); } else turn(part, markAt(part, e), 'hand');
    },
    // keys, a screen reader and a script: a finger never clicks a mark, for the surface has it (radar.css)
    click(e) { const part = partOf(e, PART); if (part) { if (isTap(part, e)) turn(part, markAt(part, e), 'hand'); else turn(part, e.target.closest(MARK), 'click'); } },
    keydown(e) {
      const part = partOf(e, PART), at = part && e.target.closest(MARK);
      if (!at || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter' && e.repeat) return e.preventDefault(); // a key that is held turns a mark one time
      const free = marksOf(part).filter(m => !isOff(m)), i = free.indexOf(at), to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: free.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      free.at(to % free.length)?.focus({ preventScroll: true });
    },
    focusin(e) { const part = partOf(e, PART), mark = part && e.target.closest(MARK); if (mark && !isControlled(part) && mark.getAttribute('tabindex') !== '0') rove(marksOf(part), mark); },
  },
});
