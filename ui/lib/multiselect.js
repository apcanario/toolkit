// Multiselect, "pick many": a person types, the list under the field gets shorter, and each answer that is taken gets a tick while the list stays open. The field says how many, and all their values go out with the form.
// The answers are the app's, as in combobox; the list, its keys and its roles are of pick-list.js, and label, hint and error are those of a field (entry.js). The rule: parts/multiselect.json.
import { all, define, give, idOf, isControlled, isOff, named, partOf, send, set, sync, write } from './core.js';
import { entry, outside } from './entry.js';
import { isOpen } from './hang.js';
import { boxOf, carrierOf, choose, close, hideIt, inputOf, isBusy, listOf, moves, nowOf, openList, optionsOf, plain, plainOf, roles, rule, shown, turns, typed, unasked, valueOf, valuesOf, wordsOf, worldOf } from './pick-list.js';

const PART = 'multiselect', MINE = `[data-part="${PART}"]`, base = entry(PART);
/** Open the list, also in code. False: the field is off. */
export const open = openList;
/** What is picked: its words, and if its answer is off, also when the app has other answers in the list now. */
const knownOf = el => worldOf(el).known ??= new Map();
/** Wrong: nothing is picked and something must be, or words with which nothing was picked. */
const judge = el => { const { value } = inputOf(el); if (!isControlled(el)) rule(el, inputOf(el).getAttribute('aria-required') === 'true' && !valuesOf(el).length || value !== '' && value !== worldOf(el).used); };
/** The answers that the button for all of them would take: those that one sees. */
const freeOf = el => { const values = new Set(valuesOf(el)); return optionsOf(el).filter(option => !option.hidden && !isOff(option) && !values.has(valueOf(option))); };

/** The values that nobody can take away: their answers are off, or were when they were in the list. */
export const heldOf = el => { const there = new Map(optionsOf(el).map(option => [valueOf(option), isOff(option)])); return valuesOf(el).filter(value => there.get(value) ?? knownOf(el).get(value)?.off); };

/** How many, which ones, and what the two buttons can do. */
function tell(el, root) {
  const input = inputOf(el), values = valuesOf(el), known = knownOf(el), count = named(el, 'count'), names = named(el, 'names'), off = input.matches(':disabled');
  for (const option of optionsOf(el)) if (option.getAttribute('aria-selected') === 'true') known.set(valueOf(option), { words: wordsOf(option), off: isOff(option) });
  if (count) {
    if (el.dataset.text) write(count, el.dataset.text.replaceAll('{count}', values.length));
    hideIt(count, !values.length);
    // the number is read with the field, before its hint and its error
    const id = idOf(count, root), had = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(x => x && x !== id), ids = [...values.length ? [id] : [], ...had].join(' ');
    if (ids) set(input, 'aria-describedby', ids); else input.removeAttribute('aria-describedby');
  }
  if (names) {
    const text = values.map(value => known.get(value)?.words).filter(Boolean).join(' · ');
    if (names.textContent !== text) names.textContent = text;
    hideIt(names, !text);
  }
  // aria-disabled and not disabled: a button that goes off under the finger keeps the focus
  for (const [name, no] of [['all', off || !freeOf(el).length], ['clear', off || values.length === heldOf(el).length]]) { const button = named(el, name); if (button) set(button, 'aria-disabled', no); }
}
function put(el, values, used = inputOf(el).value) {
  const w = worldOf(el);
  carrierOf(el).value = values.join('\n');
  w.value = carrierOf(el).value;
  w.used = used;
  choose(el); judge(el); tell(el, el.getRootNode());
}
/** The app is asked, then the values are written. The browser says no change of what a script writes: the form, the error and the app hear it here. */
function change(el, values, detail, used) {
  if (!send(el, { values, ...detail })) return;
  put(el, values, used);
  inputOf(el).dispatchEvent(new Event('change', { bubbles: true }));
}
function toggle(el, option) {
  if (isOff(option)) return;
  const value = valueOf(option), had = valuesOf(el), on = !had.includes(value);
  change(el, on ? [...had, value] : had.filter(one => one !== value), { value, on, words: wordsOf(option), option });
}
const takeAll = el => { const more = freeOf(el).map(valueOf); if (more.length) change(el, [...valuesOf(el), ...more], { on: true, option: null }); };
const takeNone = el => { const held = heldOf(el); if (valuesOf(el).length > held.length) change(el, held, { on: false, option: null }); };
/** Take one away without the list, as the button of a tag does (tag-field.js). False: it cannot go, or the app keeps it. */
export function letGo(el, value) {
  const input = inputOf(el), had = valuesOf(el);
  if (input.matches(':disabled') || input.readOnly || !had.includes(value) || heldOf(el).includes(value)) return false;
  change(el, had.filter(one => one !== value), { value, on: false, words: knownOf(el).get(value)?.words, option: optionsOf(el).find(option => valueOf(option) === value) ?? null }, worldOf(el).used ?? null); // the words in the field are not of this one: they are still to be settled
  return !valuesOf(el).includes(value);
}
/** Words with which something was picked have done their work. The whole words of one answer are that answer; never does it take one away. */
function settle(el) {
  const input = inputOf(el), text = plain(input.value), same = text && input.value !== worldOf(el).used ? optionsOf(el).filter(option => !isOff(option) && plainOf(option) === text) : [];
  if (same.length !== 1) return false;
  if (valuesOf(el).includes(valueOf(same[0]))) { worldOf(el).used = input.value; judge(el); } else toggle(el, same[0]);
  return input.value === worldOf(el).used;
}
/** The person is gone from the field: what was typed is settled, and what is wrong is told. */
function leave(el) {
  const input = inputOf(el), w = worldOf(el);
  settle(el);
  // nobody knows yet if it is wrong
  if (input.value && input.value !== w.used && isBusy(el)) { w.owes = true; return; }
  if (input.value && input.value === w.used && !isControlled(el)) { input.value = w.used = ''; judge(el); shown(el); tell(el, el.getRootNode()); }
  base.on.change({ target: input });
}
/** The next letter begins a new search. */
const anew = el => { const input = inputOf(el); if (input.value && input.value === worldOf(el).used) input.select(); };
const partWith = (e, name) => { const el = partOf(e, PART); return el && e.target === named(el, name) ? el : null; };
const inPart = (el, one) => !!one && (one === inputOf(el) || boxOf(el).contains(one));

define(PART, {
  sync(el, root) {
    const w = worldOf(el), input = inputOf(el), carrier = carrierOf(el);
    // the words of the field are no value, so the browser cannot say that nothing is picked: judge() does
    if (input.required) { input.required = false; set(input, 'aria-required', true); }
    base.sync(el, root);
    roles(el, root);
    give(listOf(el), 'aria-multiselectable', true);
    if (carrier.value !== w.value) { // at the start, after a reset, or the app wrote it
      const known = knownOf(el), there = new Set(optionsOf(el).map(valueOf));
      // a value with no answer of its own: nobody would see what goes out
      put(el, [...new Set(valuesOf(el))].filter(value => there.has(value) || known.has(value)));
      if (input.value) { w.used = undefined; judge(el); }
    } else { judge(el); choose(el); }
    shown(el);
    tell(el, root);
    // the answers came after the person had left the field
    if (w.owes && !isBusy(el)) { w.owes = false; if (!isOpen(boxOf(el)) && !inPart(el, root.activeElement)) leave(el); }
  },
  on: {
    ...base.on,
    input(e) {
      const el = partWith(e, 'input');
      if (!el) return;
      worldOf(el).used = undefined;
      judge(el);
      typed(el);
      if (!isControlled(el)) tell(el, el.getRootNode());
      base.on.input(e);
    },
    // while a person picks, an error goes and none comes: that is told when they leave
    change(e) { const el = partWith(e, 'input'); if (el) base.on.input(e); },
    keydown(e) {
      const el = partWith(e, 'input'), { key } = e;
      if (!el || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey) return;
      const input = inputOf(el), on = isOpen(boxOf(el)), now = on ? nowOf(el) : null;
      if (moves(el, e)) return;
      if (key === 'Enter') {
        // a key that is held picks one, and does not send the form
        if (on || e.repeat) e.preventDefault();
        if (e.repeat) return;
        if (!on) settle(el);
        else if (now) toggle(el, now);
        else if (!settle(el) && !isBusy(el)) close(el); // on their way: the list stays, for they come into it
        if (on) anew(el);
      } else if (key === 'Delete' && !on && !input.value && !e.repeat && !input.readOnly && !named(el, 'tag-field')) takeNone(el); // with tags in the field a person takes them one by one
    },
    reset(e) {
      base.on.reset(e);
      const { target } = e;
      // core.js brings what is in the form in line, and not a field outside it (form="...")
      setTimeout(() => { if (e.defaultPrevented) return; const out = outside(target, MINE); for (const el of [...all(target, MINE), ...out]) unasked(el); out.forEach(sync); });
    },
    // one entry for each value, as a native select gives them. This is of the browser and no state, so with data-controlled too
    formdata(e, root) {
      for (const el of all(root, `[data-part="${PART}"]`)) {
        const carrier = carrierOf(el), { name } = carrier;
        if (carrier.form !== e.target || !name || carrier.disabled) continue;
        const had = e.formData.getAll(name), at = had.findIndex(one => typeof one === 'string' && one.replaceAll('\r\n', '\n') === carrier.value);
        if (at < 0) continue;
        e.formData.delete(name);
        for (const one of [...had.slice(0, at), ...valuesOf(el), ...had.slice(at + 1)]) e.formData.append(name, one);
      }
    },
    // the focus stays in the field
    mousedown(e) { const el = partOf(e, PART); if (el && (boxOf(el).contains(e.target) || named(el, 'open')?.contains(e.target))) e.preventDefault(); },
    click(e) {
      const el = partOf(e, PART), on = name => el && named(el, name)?.contains(e.target), option = el && e.target.closest('[data-el="option"]'), input = el && inputOf(el);
      if (!el || e.defaultPrevented) return;
      if (option) { toggle(el, option); input.focus({ preventScroll: true }); anew(el); }
      else if (on('all')) { if (!isOff(named(el, 'all'))) { takeAll(el); if (el.getRootNode().activeElement === input) anew(el); } }
      else if (on('clear')) { if (!isOff(named(el, 'clear'))) takeNone(el); }
      else if (on('open')) { const was = isOpen(boxOf(el)); input.focus({ preventScroll: true }); if (was) close(el); else open(el); }
      else if (e.target === input) open(el);
    },
    focusout(e) { const el = partOf(e, PART); if (el && inPart(el, e.target) && !inPart(el, e.relatedTarget)) { close(el); leave(el); } },
    beforetoggle(e) { const el = partWith(e, 'box'); if (el) turns(el, e.target, e.newState === 'open'); },
  },
});
