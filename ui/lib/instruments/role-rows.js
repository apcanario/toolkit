// Role rows: who does what, and how hard, on a scale with a fixed number of steps. The step is a row of marks, full or empty, and its word: never a colour alone. A screen reader hears "3 of 5, hard".
// The key says what each step means, folded under the rows. The library writes the rows, for they are data; a look draws them, in CSS alone.
//   import { fill } from './instruments/role-rows.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { roles: [{ id, name, does, at: 3 }], scale: [{ name: 'Light', about: 'You can talk and sing.' }, …], words });
import { all, define, give, named, send } from '../core.js';
import '../disclosure.js';
import { dataOf, folds, keepFocus, make, said } from './make.js';
import { hold, printed, unfold } from './place.js';

const PART = 'role-rows', LEAST = 2, MOST = 7; // steps of a scale: more cannot be told apart at a glance
/** The English words. {at}, {of} and {name} are filled in. */
export const WORDS = { step: '{at} of {of}, {name}', key: 'What the marks mean' };

/** Is it a step of this scale? If not, it throws. */
export function check(scale, at) {
  const of = scale.length;
  if (of < LEAST || of > MOST) throw new Error(`role-rows: a scale has ${LEAST} to ${MOST} steps, and this one has ${of}`);
  if (!Number.isInteger(at) || at < 1 || at > of) throw new Error(`role-rows: ${at} is no step of a scale of ${of}`);
}
/** One step of a scale: its marks and its word, one picture for a screen reader. scale: the names, or { name, about }. */
export function mark(scale, at, words = WORDS) {
  check(scale, at);
  const names = scale.map(s => s.name ?? s), of = names.length;
  const el = make('span', { scale: at }, make('span', { pips: '' }, ...names.map((_, i) => make('i', { pip: '', on: i < at }))), make('span', { word: '' }, names[at - 1]));
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', said(words.step, { at, of, name: names[at - 1] }));
  return el;
}
const filled = new WeakSet();
/** The rows and the key, for a part or for another part that has roles in it. */
export function fill(part, { roles, scale, words: own = {} }) {
  const words = { ...WORDS, ...own }, list = named(part, 'rows'), key = named(part, 'key'), marks = roles.map(r => mark(scale, r.at, words));
  filled.add(part);
  wire(part);
  list.replaceChildren(...roles.map((r, i) => make('li', { row: r.id ?? i }, make('span', { name: '' }, r.name), marks[i], r.does ? make('span', { does: '' }, r.does) : '')));
  if (!key) return;
  const steps = make('ol', { steps: '' }, ...scale.map((s, i) => make('li', {}, mark(scale, i + 1, words), s.about ? make('span', { about: '' }, s.about) : '')));
  steps.setAttribute('role', 'list');
  const was = key.querySelector('details')?.open, fold = make('details', { part: 'disclosure', key: '' }, make('summary', {}, make('span', {}, words.key), make('i', { turn: '' })), steps);
  if (was) fold.open = true;
  keepFocus(part, at => key.contains(at) || null, () => key.replaceChildren(fold), () => fold.firstElementChild);
}
/** The bare part, for one that stands in another part. */
export function build(data, name) {
  const part = make('div', { part: PART, el: PART, inside: '' }, make('ul', { el: 'rows' }), make('div', { el: 'key' }));
  part.setAttribute('aria-label', name);
  fill(part, data);
  return part;
}
function wire(part) {
  folds(part, '[data-key]', (el, on, by) => { if (send(part, { phase: 'key', on, by })) hold(part, el, () => { el.open = on; }); });
  // in another part the print leaves the key folded: one for each card would be the same page again and again
  if (!part.hasAttribute('data-inside')) printed(part, () => unfold(all(part, '[data-key]')));
}

define(PART, {
  sync(part) {
    give(part, 'role', 'group');
    const list = named(part, 'rows'), data = !filled.has(part) && dataOf(part);
    if (list) give(list, 'role', 'list'); // Safari takes a list with no signs for no list
    if (data) fill(part, data);
  },
});
