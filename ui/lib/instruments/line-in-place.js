// Line in place: one line of a long record, with what stands before and after it, and a button that brings more on both sides. The found line stays at the same height under the eye.
// It never reads the record itself and never cuts a line: the app gives the lines.
//   import { fill } from './instruments/line-in-place.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { id: 'l812', lines(id, before, after) { return { before: [{ who, when, text }], line, after: [], first: false, last: false }; }, words });   or a promise; null: the line is not there any more
import { define, give, isOff, named, send, set } from '../core.js';
import { make, said, tell } from './make.js';
import { hold } from './place.js';

const PART = 'line-in-place', FIRST = 3, MORE = 10; // lines on each side at the start, and how many come with a tap
/** The English words. {n}, {before} and {after} are filled in. */
export const WORDS = { each: '{n} more on each side.', sides: '{before} more before it, {after} more after it.', all: 'This is all of it.', gone: 'This line is not there any more.', failed: 'It did not load. Try again.' };
const worlds = new WeakMap(); // part -> { id, lines, words, before, after, first, last, line, turn }

/** The found line, with a few round it. The same call with another id shows that one. */
export function fill(part, { id, lines, words = {} }) {
  const w = { part, id, lines, words: { ...WORDS, ...words }, before: 0, after: 0, first: false, last: false, line: null, turn: (worlds.get(part)?.turn ?? 0) + 1 };
  worlds.set(part, w);
  named(part, 'lines').replaceChildren();
  tell(named(part, 'told'), '');
  part.removeAttribute('aria-busy');
  ask(w, FIRST, FIRST);
}
const row = (line, found) => {
  const head = [line.when, line.who].filter(Boolean).join(' · '), p = make('p', { el: 'line' }, head ? make('em', {}, head) : '', make('span', { text: '' }, line.text));
  if (found) p.setAttribute('aria-current', 'true');
  return p;
};
function ask(w, before, after) {
  const { part } = w, turn = ++w.turn, button = named(part, 'more');
  const ok = got => { if (turn !== w.turn || worlds.get(part) !== w) return; free(); if (got) put(w, got); else gone(w, w.words.gone, true); };
  const bad = () => { if (turn !== w.turn || worlds.get(part) !== w) return; free(); if (w.line) tell(named(part, 'told'), w.words.failed); else gone(w, w.words.failed, false); };
  const free = () => { part.removeAttribute('aria-busy'); button?.removeAttribute('aria-disabled'); };
  let got;
  try { got = w.lines(w.id, before, after); } catch (e) { queueMicrotask(() => { throw e; }); return bad(); }
  if (typeof got?.then !== 'function') return ok(got);
  set(part, 'aria-busy', true); if (button) set(button, 'aria-disabled', true);
  got.then(ok, bad);
}
function gone(w, text, over) {
  const { part } = w, button = named(part, 'more');
  named(part, 'lines').replaceChildren(make('p', { none: '' }, text));
  Object.assign(w, { before: 0, after: 0, line: null });
  tell(named(part, 'told'), text);
  if (button) button.hidden = over; // when it did not load the button asks again
}
function put(w, { before = [], line, after = [], first = false, last = false }) {
  const { part, words } = w, box = named(part, 'lines'), button = named(part, 'more'), start = !w.line, up = Math.max(0, before.length - w.before), down = Math.max(0, after.length - w.after);
  const add = () => { box.prepend(...before.slice(0, up).map(l => row(l))); box.append(...after.slice(w.after).map(l => row(l))); };
  if (start) { w.line = row(line, true); box.replaceChildren(w.line); add(); middle(w); }
  // the height is kept in one task, before the next picture: hold() reads the top of the line, lets the new lines in, reads it again and moves the scroll by the difference
  else hold(part, w.line, add);
  Object.assign(w, { before: w.before + up, after: w.after + down, first, last });
  const all = first && last, had = button && part.getRootNode().activeElement === button;
  if (!start) tell(named(part, 'told'), [up + down ? said(up === down ? words.each : words.sides, { n: up, before: up, after: down }) : '', all ? words.all : ''].filter(Boolean).join(' '));
  if (button) button.hidden = all;
  if (all && had) { give(w.line, 'tabindex', -1); w.line.focus({ preventScroll: true }); }
}
// in a box of its own the found line begins in the middle; a page is not scrolled by the part. A box that has no size yet (a tile out of view) gets it with its first size
const waits = new ResizeObserver(list => { for (const { target } of list) if (target.clientHeight) { waits.unobserve(target); const w = worlds.get(target.closest('[data-part]')); if (w?.line) middle(w); } });
function middle(w) {
  const box = named(w.part, 'scroll');
  if (!box) return;
  if (!box.clientHeight) return waits.observe(box);
  const a = w.line.getBoundingClientRect(), b = box.getBoundingClientRect();
  box.scrollTop += a.top + a.height / 2 - (b.top + b.height / 2);
}
/** Ten more on each side, by the app itself, with no event. */
export function more(part) { const w = worlds.get(part), next = w && nextOf(w); if (next) ask(w, next.before, next.after); }
const nextOf = w => w.first && w.last ? null : !w.line ? { before: FIRST, after: FIRST } : { before: w.before + (w.first ? 0 : MORE), after: w.after + (w.last ? 0 : MORE) };

define(PART, {
  sync(part) {
    if (!part.matches('section, aside, article')) give(part, 'role', 'group');
    const box = named(part, 'scroll');
    if (box) give(box, 'tabindex', 0); // nothing in it takes the focus: with this the keys scroll it
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part), button = e.target.closest?.('button');
      if (!w || !button || button !== named(part, 'more') || isOff(button)) return;
      const next = nextOf(w);
      if (next && send(part, { phase: 'more', id: w.id, ...next, by: e.detail ? 'hand' : 'key' })) ask(w, next.before, next.after);
    },
  },
});
