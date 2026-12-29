// Date: one day, typed into a native date input or taken from a `month` in a box beside it. The value, min, max and required are the browser's own, so it goes with the form, and one who types needs no box.
// Here: the box, and a typed day that is not free. The days are of month.js, the place of the box is of hang.js, label, hint and error of field.js.
// Read on 2026-12-29: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/ . The rule: parts/date.json.
import { all, define, give, idOf, isControlled, isOff, named, partOf, set, sync, within } from './core.js';
import { outside, withSets } from './entry.js';
import { hide, isOpen, listens, show } from './hang.js';
import * as month from './month.js';

const PART = 'date', MINE = `[data-part="${PART}"]`, BOX = `${MINE} > [data-el="box"]`, DAY = '[data-el="day"]', STEPS = { ArrowDown: 'Alt', F4: '', ' ': '' };
const open = new WeakMap(); // part -> its box, from the word that it opens on; up: it was open
const came = new WeakMap(); // part -> the input whose key opened the box
const heard = new WeakSet(), ours = new WeakMap(); // ours: the input -> the words of the error that was written here
const partOfBox = box => box.matches?.(BOX) ? box.parentElement : null;
const inputOf = el => named(el, 'input'), monthOf = el => el.querySelector('[data-part="month"]');
const can = input => !!input && !input.matches(':disabled') && !input.readOnly;
const nowhere = root => (!root.activeElement || root.activeElement === document.body) && [null, document.body, root.host].includes(document.activeElement);
let held = false; // Enter took a day and is still down
const shared = listens(BOX, box => !can(inputOf(partOfBox(box))));

/** A day that is not free is wrong for the browser too when it was typed, so no form goes out with it. An error that the app wrote stays. */
function rule(el) {
  const input = inputOf(el), days = monthOf(el);
  // one that is off keeps its error and has no words for it
  if (!input || input.validity.customError && (input.matches(':disabled') ? !ours.has(input) : input.validationMessage !== ours.get(input))) return;
  const words = input.value && days && month.isTaken(days, input.value) ? el.closest('[data-part="field"]')?.querySelector('[data-el="error"]')?.textContent.trim() || input.value : '';
  if (words !== (ours.get(input) ?? '')) input.setCustomValidity(words);
  if (words) ours.set(input, words); else ours.delete(input);
}
const pressed = new WeakMap(); // a click on a day -> its part: an app that draws the days again as it hears the day takes the button out of it
/** Before the field looks at it: is the day right? */
const listen = el => { if (heard.has(el)) return; heard.add(el); for (const type of ['input', 'change', 'invalid']) el.addEventListener(type, e => { if (e.target === inputOf(el)) rule(el); }, true); el.addEventListener('click', e => { const day = e.target.closest?.(DAY); if (day && !isOff(day)) pressed.set(e, el); }, true); };
// a fieldset that goes off says no event, and takes all that is in it along
const sets = withSets(MINE, el => { if (!isControlled(el)) state(el); });
function state(el) {
  const box = named(el, 'box'), button = named(el, 'opener'), on = can(inputOf(el));
  if (!box || !button) return;
  if (!on && isOpen(box)) hide(box);
  // drawn again or moved while it was open: the browser closes it and says nothing
  const last = open.get(el);
  if (last && (last.box !== box || last.up && !isOpen(box))) { open.delete(el); came.delete(el); }
  // and not isOpen(): this can run between the word that it opens and the opening
  set(button, 'aria-expanded', open.has(el));
  set(button, 'aria-disabled', !on);
}

define(PART, {
  sync(el, root) {
    const box = named(el, 'box'), button = named(el, 'opener');
    if (!box || !button) return;
    // a copy of a field has the id of the first one: it gets its own
    if (box.id && root.getElementById(box.id) !== box) box.removeAttribute('id');
    set(button, 'popovertarget', idOf(box, root));
    give(button, 'aria-haspopup', 'dialog');
    give(box, 'role', 'dialog');
    sets(el);
    rule(el);
    state(el);
  },
  // with data-controlled too: a day that is not free does not go out
  opens(el) { for (const part of within(el, MINE)) { listen(part); rule(part); } },
  on: {
    ...shared,
    // what is in the form, core.js brings in line itself
    reset({ target }) { setTimeout(() => { for (const el of outside(target, MINE)) { rule(el); if (monthOf(el)) month.show(monthOf(el), true); } }); },
    beforetoggle(e, root) {
      const el = partOfBox(e.target);
      shared.beforetoggle(e, root);
      if (!el || e.defaultPrevented) return;
      if (e.newState !== 'open') return void open.delete(el);
      if (isOpen(e.target)) return;
      const now = { box: e.target, up: false };
      open.set(el, now);
      // the browser opens it right after this. Is it closed by then, the part was moved in the same moment
      setTimeout(() => { now.up = true; if (open.get(el) === now && !isOpen(now.box)) sync(el); });
      came.delete(el);
      const days = monthOf(el);
      if (!days) return;
      month.show(days, true);
      // the browser gives the focus to it as it opens, and to the first one that has the word: "toggle", which takes it away, can come after the next opening
      for (const button of all(el, `${DAY}[autofocus]`)) button.removeAttribute('autofocus');
      month.stopOf(days)?.setAttribute('autofocus', '');
    },
    toggle(e, root) {
      shared.toggle(e, root);
      const el = partOfBox(e.target), input = el && came.get(el);
      if (!el) return;
      for (const button of all(el, `${DAY}[autofocus]`)) button.removeAttribute('autofocus');
      if (e.newState === 'closed') { came.delete(el); if (input && root.activeElement === named(el, 'opener')) input.focus({ preventScroll: true }); }
    },
    // closed, and the focus is back in the input: "toggle" comes later and gives it no second time
    focusin(e) { const el = partOf(e, PART); if (el && !open.has(el) && e.target === came.get(el)) came.delete(el); },
    click(e, root) {
      shared.click(e, root);
      const el = !e.defaultPrevented && pressed.get(e), box = el && named(el, 'box');
      if (!box) return;
      // month.js was here before this and wrote the day; the one that it had already closes the box too
      if (isOpen(box)) hide(box);
      // the app drew the part again, and the focus went with the old one
      const { id } = inputOf(el), now = !el.isConnected && id && root.getElementById(id);
      if (now && nowhere(root)) named(now.closest(MINE), 'opener')?.focus({ preventScroll: true });
    },
    keydown(e) {
      // the box is closed and the focus is back, and the key is still down: it opens nothing and sends no form
      if (!e.repeat) held = false; else if (held && e.key === 'Enter') return e.preventDefault();
      const el = partOf(e, PART);
      if (!el || e.isComposing || e.ctrlKey || e.metaKey || e.shiftKey) return;
      // the key that opened the box is still down: it does not take a day too
      if (e.target.closest(DAY)) { if (e.key === 'Enter' || e.key === ' ') { if (e.repeat) e.preventDefault(); else held = e.key === 'Enter'; } return; }
      if (e.defaultPrevented || e.target !== inputOf(el) || !(e.key in STEPS) || e.altKey !== (STEPS[e.key] === 'Alt') || !named(el, 'opener') || !named(el, 'box') || !can(e.target)) return;
      // the keys that open the calendar of the browser open this one
      e.preventDefault();
      if (show(named(el, 'box'), named(el, 'opener'))) came.set(el, e.target);
    },
  },
  gone(el) { open.delete(el); came.delete(el); },
});
