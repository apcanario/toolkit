// Time field: a native time input in a `field`, and beside it a box with the times that the app offers. The value, min, max and step are the browser's own, so it goes with the form, and a time can be typed that is not in the box.
// Here: the box. One press takes a time; one that the rule of the input does not allow is off. The place of the box is of hang.js, first letters are of letters.js, label, hint and error of field.js.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/ . Home, End and the first letters are of it; that up and down go a row, and left and right one time, is of the calendar. The rule: parts/time-field.json.
import { all, define, give, idOf, isControlled, isOff, named, partOf, send, set, sync } from './core.js';
import { outside } from './entry.js';
import { hide, isOpen, listens, show } from './hang.js';
import { find, isTyping } from './letters.js';

const PART = 'time-field', MINE = `[data-part="${PART}"]`, BOX = `${MINE} [data-el="box"]`, OPTION = '[data-el="option"]', OUT = 'data-out', STEPS = { ArrowDown: 'Alt', F4: '', ' ': '' };
const open = new Map(); // part -> what its open box knows: its box, is that one up, is the focus on a time, on which one, and did a person begin with a 0
const came = new WeakMap(); // part -> the input whose key opened the box
const partOfBox = box => box.matches?.(BOX) ? box.closest(MINE) : null;
const can = input => !!input && !input.matches(':disabled') && !input.readOnly;
const listOf = el => all(el, OPTION).filter(option => !option.hidden);
/** "09:30:00" is "09:30". */
const short = time => time.replace(/^(\d\d:\d\d):00(\.0+)?$/, '$1');
const nowhere = root => (!root.activeElement || root.activeElement === document.body) && [null, document.body, root.host].includes(document.activeElement);
let held = false; // Enter took a time and is still down
const shared = listens(BOX, box => !can(named(partOfBox(box), 'input')) || !listOf(partOfBox(box)).length);

let hours;
/** A time in the language of this browser, which its own field mostly has too: "14:30" or "2:30 PM". */
const say = time => { hours ??= new Intl.DateTimeFormat(undefined, { timeStyle: 'short', timeZone: 'UTC' }); return hours.format(new Date(`1970-01-01T${time}Z`)); };
/** Is a time right for the input? A copy says it, with the rule of the browser: min, max, a night from 22:00 to 06:00, and step. */
function rule(input) {
  const copy = input.cloneNode();
  return time => { copy.value = time; return copy.value !== '' && copy.validity.valid; };
}
/** Which time is the one of the input, and which ones are off. */
function draw(el) {
  const input = named(el, 'input'), fits = rule(input), value = short(input.value);
  for (const option of all(el, OPTION)) {
    const off = !fits(option.value);
    if (!option.textContent.trim() && !Number.isNaN(Date.parse(`1970-01-01T${option.value}Z`))) option.textContent = say(option.value);
    give(option, 'role', 'option');
    set(option, 'aria-selected', value !== '' && short(option.value) === value);
    // one that the app turned off itself has no mark, and stays off
    if (off && !isOff(option)) { set(option, OUT, ''); set(option, 'aria-disabled', true); } else if (!off && option.hasAttribute(OUT)) for (const name of [OUT, 'aria-disabled']) option.removeAttribute(name);
  }
}
/** Where one comes in: at the time of the input, at the last one before it, or at the first that can be taken. */
function door(el) {
  const { value: now, min, max } = named(el, 'input'), value = short(now), list = listOf(el), same = list.find(option => short(option.value) === value);
  // a night begins at min: 23:00 is before 01:00
  const at = time => (min && max && min > max && time < min ? 1 : 0) + time, earlier = value ? list.filter(option => at(option.value) < at(value)) : [];
  return same ?? earlier.find(option => earlier.every(one => at(one.value) <= at(option.value))) ?? list.find(option => !isOff(option)) ?? list[0];
}
const stopAt = (el, stop) => { for (const option of all(el, OPTION)) set(option, 'tabindex', option === stop ? 0 : -1); };

function take(el, option, root) {
  const input = named(el, 'input'), { value } = option;
  if (isOff(option) || !can(input)) return;
  const { id } = input, from = came.get(el), same = short(input.value) === short(value), does = !same && send(el, { value });
  hide(named(el, 'box'));
  if (!does) return;
  input.value = value;
  // the browser says nothing of what a script writes: the field, the form and the app hear it as if it was typed
  const now = () => input.isConnected ? input : id && root.getElementById(id);
  for (const type of ['input', 'change']) now()?.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
  // the app drew the part again, and the focus went with the old one
  if (nowhere(root) && now()) (from ? now() : named(now().closest(MINE) ?? el, 'opener'))?.focus({ preventScroll: true });
}
/** Where a key leads from a time, or null. */
function goal(e, el, option, list) {
  const at = list.indexOf(option), { key } = e;
  if (key.length === 1) {
    const state = open.get(el);
    if (!isTyping(el, e.timeStamp)) state.zero = key === '0';
    // "9" finds 09:00 too
    return find(el, list, at, key, e.timeStamp, one => state.zero ? one.textContent : one.textContent.trim().replace(/^0/, '')) ?? option;
  }
  const on = getComputedStyle(option.parentElement).direction === 'rtl' ? -1 : 1, top = list[0].offsetTop, row = list.filter(one => one.offsetTop === top).length, last = list.length - 1;
  const to = { ArrowRight: at + on, ArrowLeft: at - on, ArrowDown: at + row, ArrowUp: at - row, Home: 0, End: last }[key];
  if (to === undefined) return null;
  // under it the last line can be shorter: then its last one
  return list[to] ?? (key === 'ArrowDown' && list[last].offsetTop > option.offsetTop ? list[last] : option);
}

// a fieldset that goes off says no event, and takes all that is in it along
const shut = el => { if (open.has(el) && !can(named(el, 'input'))) hide(named(el, 'box')); }, watched = new WeakSet();
const watch = set => { if (watched.has(set)) return; watched.add(set); new MutationObserver(() => all(set, MINE).forEach(shut)).observe(set, { attributeFilter: ['disabled'] }); };

define(PART, {
  sync(el, root) {
    const input = named(el, 'input'), box = named(el, 'box'), button = named(el, 'opener'), list = named(el, 'list'), label = el.closest('[data-part="field"]')?.querySelector('[data-el="label"]');
    if (!input || !box || !button || !list) return;
    give(list, 'role', 'listbox');
    if (label && !list.hasAttribute('aria-label')) give(list, 'aria-labelledby', idOf(label, root));
    if (!root.getElementById(button.getAttribute('popovertarget'))) set(button, 'popovertarget', idOf(box, root));
    give(button, 'aria-haspopup', 'listbox');
    for (let set = el.closest('fieldset'); set; set = set.parentElement?.closest('fieldset')) watch(set);
    // drawn again or moved while it was open: the browser closes it and says nothing
    const last = open.get(el);
    if (last && (last.box !== box || last.up && !isOpen(box))) { open.delete(el); came.delete(el); }
    shut(el);
    // and not isOpen(): this can run between the word that it opens and the opening
    set(button, 'aria-expanded', open.has(el));
    set(button, 'aria-disabled', input.disabled || input.readOnly);
    draw(el);
    if (!open.has(el)) return stopAt(el, door(el));
    // the app drew the times again, and the one with the focus went
    const state = open.get(el), times = listOf(el), now = times.includes(state.at) ? state.at : times.find(option => option.value === state.at?.value) ?? door(el);
    stopAt(el, now);
    if (state.on && now !== state.at && isOpen(box) && nowhere(root)) now?.focus();
  },
  on: {
    ...shared,
    input(e) { const el = partOf(e, PART); if (el && !isControlled(el) && e.target === named(el, 'input')) { draw(el); if (!open.has(el)) stopAt(el, door(el)); } },
    // what is in the form, core.js brings in line itself
    reset({ target }) { setTimeout(() => { for (const el of outside(target, MINE)) if (!isControlled(el)) { draw(el); stopAt(el, door(el)); } }); },
    beforetoggle(e, root) {
      const el = partOfBox(e.target);
      shared.beforetoggle(e, root);
      if (!el || e.defaultPrevented) return;
      if (e.newState !== 'open') return void open.delete(el);
      if (isOpen(e.target)) return;
      const first = door(el);
      const state = { box: e.target, up: false, on: false, at: first, zero: false };
      open.set(el, state);
      came.delete(el);
      // the browser opens it right after this. Is it closed by then, the part was moved in the same moment
      setTimeout(() => { state.up = true; if (open.get(el) === state && !isOpen(state.box)) sync(el); });
      stopAt(el, first);
      // the browser gives the focus to it as it opens, and to the first one that has the word: "toggle", which takes it away, can come after the next opening
      for (const option of all(el, `${OPTION}[autofocus]`)) option.removeAttribute('autofocus');
      first.setAttribute('autofocus', '');
    },
    toggle(e, root) {
      shared.toggle(e, root);
      const el = partOfBox(e.target), input = el && came.get(el);
      if (!el) return;
      for (const option of all(el, `${OPTION}[autofocus]`)) option.removeAttribute('autofocus');
      if (e.newState === 'closed') { came.delete(el); if (input && root.activeElement === named(el, 'opener')) input.focus({ preventScroll: true }); }
      // with its place the box can be lower than its times
      else { const box = e.target; requestAnimationFrame(() => { const at = root.activeElement; if (at && box.contains(at)) at.scrollIntoView({ block: 'nearest' }); }); }
    },
    // closed, and the focus is back in the input: "toggle" comes later and gives it no second time
    focusin(e) { const el = partOf(e, PART), option = el && e.target.closest(OPTION); const state = el && open.get(el); if (el && !state && e.target === came.get(el)) came.delete(el); if (state) { state.on = !!option; if (option) state.at = option; } if (option) stopAt(el, option); },
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART), option = el && !e.defaultPrevented && e.target.closest(OPTION);
      if (option) take(el, option, root);
    },
    keydown(e) {
      // the box is closed and the focus is back, and the key is still down: it sends no form, and opens nothing
      if (!e.repeat) held = false; else if (held && e.key === 'Enter') return e.preventDefault();
      const el = partOf(e, PART), option = el && e.target.closest(OPTION);
      if (!el || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.shiftKey && !option) return;
      if (option && !e.altKey) {
        const press = e.key === 'Enter' || e.key === ' ' && !isTyping(el, e.timeStamp);
        // the key that opened the box is still down: it does not take a time too
        if (press) { if (e.repeat) e.preventDefault(); else held = e.key === 'Enter'; return; }
        const to = goal(e, el, option, listOf(el));
        if (to) { e.preventDefault(); to.focus(); }
      } else if (e.target === named(el, 'input') && e.key in STEPS && e.altKey === (STEPS[e.key] === 'Alt') && named(el, 'opener') && can(e.target)) {
        // the keys that open the clock of the browser open this one
        e.preventDefault();
        if (show(named(el, 'box'), named(el, 'opener'))) came.set(el, e.target);
      }
    },
  },
  gone(el) { open.delete(el); came.delete(el); },
});
