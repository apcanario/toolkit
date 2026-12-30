// Strip: which notes sound now, on a ruler. Nobody can touch it. A look draws the ruler and the marks from plain data; a list of words has the same for a screen reader, which finds it when it looks and is never told of a change.
// The library has no colour, no names of notes, no clock and no loop of frames: an app with a clock has a frame already, and says draw(part) in it.
// It comes from github.com/apcanario/rdr at db0bd61, screen.js:141-147. The words are of the library.
//   import { wear, feed, draw } from './instruments/strip.js'; import { mount } from './core.js'; mount(document);
//   feed(part, () => data);   wear(part, look);   in each frame: draw(part)
import { all, define, give, isControlled, write } from '../core.js';
import { bareOf, redraws } from '../draw/ink.js';
import { plain } from '../draw/strip-ink.js';
import { still } from './frames.js';

const PART = 'strip', NOTE = '[data-el="note"]';
const EDGE = 10, ROOM = 3; // px that stay free at both ends; how much the ruler goes past the lowest and the highest
const SAID = 1000;         // ms between two notes for a screen reader
const looks = new WeakMap(), asks = new WeakMap(), told = new WeakMap();

/** The system asks for less motion, or the app does (data-still). */
export const isStill = still;
/** Put a drawing on a part: { frame(part, view, still, now) }. Gives back off(). With none the base draws it, or the draw.js of the theme. */
export function wear(part, look) { if (look) bareOf(part); looks.set(part, look); return () => { if (looks.get(part) === look) looks.delete(part); }; }
/** ask(part) gives the data of the app, new for each drawing. The contract has its form. */
export function feed(part, ask) { asks.set(part, ask); }
const based = redraws((part, now) => draw(part, now));
/** Draw now. */
export function draw(part, now = performance.now()) {
  const look = looks.get(part), data = asks.get(part)?.(part);
  if (!data) return;
  if (look?.frame) look.frame(part, viewOf(data), still(part), now); else if (!look) based(part, PART, plain, now)?.(viewOf(data), still(part));
  if (!isControlled(part)) say(part, data);
}
/** What a look draws: a tick for each whole step, and a place for each note. */
function viewOf({ w, h, low, high, notes, on }) {
  const from = Math.min(...notes, low) - ROOM, to = Math.max(...notes, high) + ROOM, x = v => EDGE + (w - 2 * EDGE) * (v - from) / (to - from), ticks = [];
  for (let step = Math.ceil(from); step <= to; step++) ticks.push({ step, x: x(step), on: !!on?.(step) });
  return { w, h, ticks, notes: notes.map((value, i) => ({ value, i, x: x(value) })) };
}

// ---- the words: only a new one is written, and after a wait they are those of the last drawing ----
function say(part, { notes, name }) {
  const was = told.get(part) ?? { steps: null, timer: 0 }, steps = notes.map(Math.round).join();
  told.set(part, was);
  if (!name || was.steps === steps || was.timer) return;
  was.steps = steps;
  all(part, NOTE).forEach((el, i) => { spell(el, notes[i] === undefined ? '' : name(Math.round(notes[i]))); });
  was.timer = setTimeout(() => { was.timer = 0; const data = part.isConnected && asks.get(part)?.(part); if (data && !isControlled(part)) say(part, data); }, SAID);
}
const spell = (el, text) => { if (el.firstChild) write(el, text); else el.textContent = text; };

define(PART, { sync(part) { give(part, 'role', 'group'); } });
