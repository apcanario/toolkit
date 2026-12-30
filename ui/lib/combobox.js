// Combobox, "search and pick": a person types, the list under the field gets shorter, and one of its answers is picked. The value of that one goes out with the form.
// The answers are the app's: all of them in the markup, or with data-asks those that it finds for what is typed. The list, its keys and its roles are of pick-list.js; label, hint and error are those of a field (entry.js). The rule: parts/combobox.json.
import { afterReset, all, define, idOf, isControlled, isOff, named, partOf, send, sync } from './core.js';
import { entry, outside } from './entry.js';
import { isOpen } from './hang.js';
import { has, needs, node } from './markup.js';
import { boxOf, carrierOf, choose, close, filter, inputOf, isBusy, moves, nowOf, openList, optionsOf, pickedOf, plain, plainOf, roles, rule, shown, turns, typed, unasked, valueOf, wordsOf, worldOf } from './pick-list.js';

const PART = 'combobox', MINE = `[data-part="${PART}"]`, base = entry(PART);
/** Open the list, also in code. False: the field is off. */
export const open = openList;
/** Words that are none of the answers are no value. */
const judge = el => rule(el, inputOf(el).value !== '' && !carrierOf(el).value);
/** The value and the words of the field. */
function put(el, value, words) {
  const w = worldOf(el), input = inputOf(el);
  carrierOf(el).value = w.value = value;
  if (words !== undefined && input.value !== words) input.value = words;
  w.words = value ? input.value : ''; w.owes = false;
  judge(el); choose(el);
}
function take(el, option) {
  if (isOff(option)) return;
  const input = inputOf(el), value = valueOf(option), words = wordsOf(option), same = carrierOf(el).value === value && input.value === words;
  const go = !same && send(el, { value, words, option });
  if (go) put(el, value, words);
  close(el);
  filter(el);
  // the browser says no change of what a script writes: the form, the error and the app hear it here
  if (go) input.dispatchEvent(new Event('change', { bubbles: true }));
}
/** A person typed the whole of one answer and picked nothing: that is the one. Not when two have the same words. */
function settle(el) {
  const text = plain(inputOf(el).value), same = text && !carrierOf(el).value ? optionsOf(el).filter(option => !isOff(option) && plainOf(option) === text) : [];
  if (same.length === 1) take(el, same[0]);
  return same.length === 1;
}
/** The field with its list, from words and answers. Put it into the page, or into a form. */
export function make({ label, name, options, none, open: opens, value, hint, error, required, id }) {
  needs(PART, { label, name, options, none }, 'label', 'name', 'options', 'none');
  // the value of an answer is always written: read from the words it would lose its spaces, and a blank one is no value
  const answers = options.map(one => { const { words, value, off } = Object(one) === one ? one : { words: one }; needs(PART, { words }, 'words'); return { words, value: has(value) ? value : words, off }; }), was = value == null ? null : answers.find(one => String(one.value) === String(value));
  const input = node('input', { 'data-el': 'input', id, type: 'text', value: was?.words, required });
  const title = node('label', { 'data-el': 'label', for: idOf(input, document) }, label);
  return node('div', { 'data-part': PART, 'data-el': PART },
    title,
    input,
    has(opens) ? node('button', { type: 'button', 'data-el': 'open', 'aria-label': opens }) : null,
    node('input', { 'data-el': 'value', name, value: was?.value, autocomplete: 'off', hidden: true }),
    has(hint) ? node('p', { 'data-el': 'hint' }, hint) : null,
    has(error) ? node('p', { 'data-el': 'error', hidden: true }, error) : null,
    node('div', { 'data-el': 'box', popover: 'manual' },
      node('ul', { 'data-el': 'list' }, answers.map(one => node('li', { 'data-el': 'option', 'data-value': one.value, 'aria-disabled': one.off ? 'true' : null }, one.words))),
      node('div', { 'data-el': 'said' }, node('p', { 'data-el': 'none', hidden: true }, none))));
}
const partWith = (e, name) => { const el = partOf(e, PART); return el && e.target === named(el, name) ? el : null; };

define(PART, {
  sync(el, root) {
    const w = worldOf(el), input = inputOf(el), box = boxOf(el), carrier = carrierOf(el);
    base.sync(el, root);
    roles(el, root);
    if (carrier.value !== w.value) { // at the start, after a reset, or the app wrote it
      const option = pickedOf(el);
      // a value with no words and no answer of its own: nobody would see what goes out
      if (carrier.value && !option && !input.value) carrier.value = '';
      put(el, carrier.value, option ? wordsOf(option) : w.value && !carrier.value && input.value === w.words ? '' : undefined);
    } else { judge(el); choose(el); }
    shown(el);
    // the answers came after the person had left the field, or had said that this is it
    if (w.owes && !isBusy(el)) { w.owes = false; if (!isOpen(box) && !settle(el) && root.activeElement !== input) base.on.change({ target: input }); }
  },
  on: {
    ...base.on,
    input(e) {
      const el = partWith(e, 'input');
      if (!el) return;
      const w = worldOf(el), carrier = carrierOf(el);
      // other words: what was picked is no more
      if (carrier.value && e.target.value !== w.words && send(el, { value: '', words: '', option: null })) put(el, '');
      judge(el);
      typed(el);
      base.on.input(e);
    },
    change(e) {
      const el = partWith(e, 'input');
      if (!el || settle(el)) return;
      // nobody knows yet if it is wrong
      if (isBusy(el) && e.target.value && !carrierOf(el).value) worldOf(el).owes = true; else base.on.change(e);
    },
    keydown(e) {
      const el = partWith(e, 'input'), { key } = e;
      if (!el || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey) return;
      const on = isOpen(boxOf(el)), now = on ? nowOf(el) : null;
      if (moves(el, e)) return;
      if (key === 'Enter') {
        // a key that is held picked an answer: it does not send the form too
        if (on || e.repeat) e.preventDefault();
        if (!on || e.repeat) return;
        if (now) take(el, now); else if (!settle(el) && !isBusy(el)) close(el); // on their way: the list stays, for they come into it
      } else if (key === 'Tab') { if (now) take(el, now); } // as in a select: a person went to it with the arrows
    },
    reset(e) {
      base.on.reset(e);
      // taken now: in a shadow root the event has no target any more when the timer runs
      const { target } = e;
      afterReset(e, () => { for (const el of [...all(target, MINE), ...outside(target, MINE)]) {
        const input = inputOf(el), carrier = carrierOf(el), first = carrier.defaultValue, option = pickedOf(el);
        unasked(el);
        // a script has written other words since: they stay, and the first value is not theirs
        if (!isControlled(el) && input.value !== input.defaultValue && carrier.value === first && !(option && plainOf(option) === plain(input.value))) carrier.value = '';
        // the words of the old pick mean nothing now, also when the same ones stand there again
        Object.assign(worldOf(el), { value: undefined, words: first && input.defaultValue });
        sync(el);
      } });
    },
    // the focus stays in the field
    mousedown(e) { const el = partOf(e, PART); if (el && (boxOf(el).contains(e.target) || named(el, 'open')?.contains(e.target))) e.preventDefault(); },
    click(e) {
      const el = partOf(e, PART), option = el && e.target.closest('[data-el="option"]'), input = el && inputOf(el);
      if (!el || e.defaultPrevented) return;
      if (option) { take(el, option); input.focus({ preventScroll: true }); }
      else if (named(el, 'open')?.contains(e.target)) { const on = isOpen(boxOf(el)); input.focus({ preventScroll: true }); if (on) close(el); else open(el); }
      else if (e.target === input) open(el);
    },
    focusout(e) { const el = partWith(e, 'input'), box = el && boxOf(el); if (el && !box.contains(e.relatedTarget)) close(el); },
    beforetoggle(e) { const el = partWith(e, 'box'); if (el) turns(el, e.target, e.newState === 'open'); },
  },
});
