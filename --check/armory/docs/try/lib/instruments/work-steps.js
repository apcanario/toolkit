// Work steps: what a machine does for an answer. At work one line says the step of now, and nothing moves; after it "3 steps" stands in the same place, folded, and opens to the list.
// A screen reader hears the first step, then no more than one in five seconds, and at the end the answer. The fold is the disclosure of the library, a native details.
//   import { done, failed, step } from './instruments/work-steps.js'; import { mount } from './core.js'; mount(document);
//   step(part, 'looks for: river maps'); step(part, 'reads: map 14'); failed(part, 'the file is broken'); done(part);
import { define, give, named, send, set } from '../core.js';
import '../disclosure.js';
import { dataOf, make, said } from './make.js';

const PART = 'work-steps', EACH = 5000, READ = 3000; // ms between two steps that a screen reader hears; ms that the answer stays a live region after the work
/** The English words. {n} and {failed} are filled in; one and other are the plural of the language. */
export const WORDS = { lang: 'en', steps: { one: '{n} step', other: '{n} steps' }, failed: { one: '{n} step, {failed} failed', other: '{n} steps, {failed} failed' }, begins: 'Begins…', stopped: { zero: 'Stopped', one: 'Stopped after {n} step', other: 'Stopped after {n} steps' }, bad: 'failed' };
const worlds = new WeakMap(); // part -> { is, words, n, bad, last, told, late, now }
const worldOf = part => { if (!worlds.has(part)) worlds.set(part, { part, words: WORDS, is: null, n: 0, bad: 0, last: null, told: -Infinity, late: 0, now: '' }); return worlds.get(part); };
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const plural = (w, forms, by) => said((by.n ? null : forms.zero) ?? forms[new Intl.PluralRules(w.words.lang).select(by.n)] ?? forms.other, by);

/** The words of the app, and steps that are done already, as in a talk that is loaded again: { steps: ['a', { text, failed: true or 'why' }], stopped, words }. */
export function fill(part, { steps = [], stopped: broken = false, words = {} } = {}) {
  const w = worldOf(part);
  w.words = { ...WORDS, ...words };
  empty(w);
  for (const s of steps) { add(w, s.text ?? s); if (s.failed) fail(w, s.failed === true ? '' : s.failed); }
  end(w, broken ? 'stopped' : 'done');
}
function empty(w) { clearTimeout(w.late); Object.assign(w, { n: 0, bad: 0, last: null, told: -Infinity, now: '' }); named(w.part, 'steps').replaceChildren(); say(named(w.part, 'told'), ''); }
/** New work begins: the list of the old one goes. step() does it by itself, but not after a person stopped the work: a step that was on its way must not start it again. */
export function start(part) {
  const w = worldOf(part), fold = part.querySelector('details'), at = part.getRootNode().activeElement;
  empty(w);
  write(part, w.words.begins);
  w.is = 'work';
  set(part, 'data-is', 'work');
  // the answer says that it is not ready: then a screen reader waits, and reads it when it is whole
  const answer = named(part, 'answer'), stop = named(part, 'stop');
  clearTimeout(w.quiet);
  if (answer) { if (!answer.hasAttribute('aria-live')) { w.live = true; set(answer, 'aria-live', 'polite'); } set(answer, 'aria-busy', true); }
  if (stop) stop.hidden = false;
  named(part, 'now').hidden = false;
  const had = fold.contains(at);
  fold.open = false; fold.hidden = true;
  if (had) { const now = named(part, 'now'); if (!stop) give(now, 'tabindex', -1); (stop ?? now).focus({ preventScroll: true }); }
}
function add(w, text) { w.n++; w.last = make('li', { step: '' }, make('span', { text: '' }, text)); named(w.part, 'steps').append(w.last); }
function fail(w, why) { if (!w.last || w.last.hasAttribute('data-failed')) return; w.bad++; w.last.dataset.failed = ''; w.last.append(' ', make('b', { word: '' }, w.words.bad), ...why ? [' ', make('span', { why: '' }, why)] : []); }
/** The step that is done now: one short line, with no more in it than the person may see. */
export function step(part, text) {
  const w = worldOf(part);
  if (w.is === 'stopped') return;
  if (w.is !== 'work') start(part);
  add(w, text);
  now(w, text);
}
function write(part, text) {
  const line = named(part, 'now');
  if (!line.querySelector('[data-text]')) line.replaceChildren(make('i', { run: '' }), make('span', { text: '' }));
  say(line.querySelector('[data-text]'), text);
}
function now(w, text) {
  write(w.part, text);
  // the first at once, then the newest one when five seconds are over
  w.now = text;
  clearTimeout(w.late);
  const speak = () => { w.told = performance.now(); say(named(w.part, 'told'), w.now); }, wait = w.told + EACH - performance.now();
  if (wait <= 0) speak(); else w.late = setTimeout(speak, wait);
}
/** The step of now failed; the work goes on. The list says it with a word. */
export function failed(part, why = '') {
  const w = worldOf(part);
  if (w.is !== 'work' || !w.last) return;
  fail(w, why);
  now(w, [w.last.firstElementChild.textContent, w.words.bad].join(' '));
}
/** The work is done, and the answer is there. */
export const done = part => { const w = worldOf(part); if (w.is === 'work') end(w, 'done'); };
/** A person stopped it, and the app says so. The button of the part does it by itself. */
export const stopped = part => { const w = worldOf(part); if (w.is === 'work') end(w, 'stopped'); };
function end(w, is) {
  const { part } = w, fold = part.querySelector('details'), stop = named(part, 'stop'), answer = named(part, 'answer'), had = stop && part.getRootNode().activeElement === stop;
  clearTimeout(w.late);
  w.is = is;
  set(part, 'data-is', is === 'done' && w.bad ? 'failed' : is);
  say(named(part, 'told'), '');
  const by = { n: w.n, failed: w.bad }, words = is === 'stopped' ? w.words.stopped : w.bad ? w.words.failed : w.words.steps, head = fold.querySelector('summary');
  if (!head.querySelector('[data-text]')) head.replaceChildren(make('span', { text: '' }), make('i', { turn: '' }));
  say(head.querySelector('[data-text]'), plural(w, words, by));
  named(part, 'now').hidden = true;
  fold.hidden = !w.n && is !== 'stopped';
  if (stop) stop.hidden = true;
  if (had) { if (!fold.hidden) head.focus({ preventScroll: true }); else if (answer) { give(answer, 'tabindex', -1); answer.focus({ preventScroll: true }); } }
  if (!answer) return;
  set(answer, 'aria-busy', false);
  // it has been read by then: a source that opens in it later is not said a second time
  if (w.live) w.quiet = setTimeout(() => { w.live = false; answer.removeAttribute('aria-live'); }, READ);
}

define(PART, {
  sync(part) {
    const list = named(part, 'steps'), data = !worlds.has(part) && dataOf(part);
    if (list) give(list, 'role', 'list'); // Safari takes a list with no signs for no list
    if (data) fill(part, data);
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), button = e.target.closest?.('button');
      if (part && button && button === named(part, 'stop') && send(part, { phase: 'stop', by: e.detail ? 'hand' : 'key' })) stopped(part);
    },
  },
});
