// Date range: a first day and a last day, each a native date input in a `field`, and one calendar beside them where two presses pick both. The values, min, max and required are the browser's own, so they go with the form.
// Here: the last day is not before the first, and the calendar. The box is of hang.js, the days are of calendar.js, the two errors of entry.js.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/ . The rule: parts/date-range.json.
import { all, define, give, idOf, named, partOf, send, set, within } from './core.js';
import * as calendar from './calendar.js';
import { judge, outside } from './entry.js';
import { hide, isOpen, listens, show } from './hang.js';

const PART = 'date-range', BOX = `[data-part="${PART}"] [data-el="box"]`, STEPS = { ArrowDown: 'Alt', F4: '', ' ': '' };
const open = new WeakMap(); // part -> what its open calendar knows: the day with the focus, the first one that was picked, the one under the mouse
const came = new WeakMap(); // part -> the field whose key opened the box
const heard = new WeakSet(), ours = new WeakMap(); // ours: the last day -> the words of the error that was written here
const inputOf = (el, name) => { const field = named(el, name); return field && named(field, 'input'); };
const can = input => !!input && !input.matches(':disabled') && !input.readOnly;
const both = el => { const from = inputOf(el, 'from'), to = inputOf(el, 'to'); return from && to ? { from, to, least: from.min, most: to.max } : null; };
const free = el => { const two = both(el); return !!two && can(two.from) && can(two.to); };
const shared = listens(BOX, box => !free(box.closest(`[data-part="${PART}"]`)));

/** A last day before the first is wrong for the browser too, so no form goes out with it. An error that the app wrote stays. */
function order(el) {
  const two = both(el);
  if (!two) return;
  const { from, to } = two, wrong = !!from.value && !!to.value && to.value < from.value, mine = ours.get(to);
  if (to.validity.customError && to.validationMessage !== mine) return;
  const words = wrong ? named(named(el, 'to'), 'error')?.textContent.trim() || to.value : '';
  if (words !== (to.validity.customError ? mine : '')) to.setCustomValidity(words);
  if (wrong) ours.set(to, words); else ours.delete(to);
}
function draw(el) {
  const state = open.get(el), two = both(el), table = named(el, 'days');
  if (!state || !two || !table) return;
  const { first, at } = state, { least, most } = two, end = first && (state.over ?? at), [from, to] = !first ? [two.from.value, two.to.value] : end === first ? [first, ''] : [first, end].sort();
  calendar.draw(table, named(el, 'month'), { at, from, to, least, most });
  for (const [name, way] of [['before', -1], ['after', 1]]) { const button = named(el, name); if (button) set(button, 'aria-disabled', calendar.atEnd(at, way, least, most)); }
  for (const [name, now] of [['pick-from', !first], ['pick-to', !!first]]) { const words = named(el, name); if (words && words.hidden === now) words.hidden = !now; }
}
const focus = el => { const state = open.get(el), table = named(el, 'days'); if (state && table) calendar.buttonOf(table, state.at)?.focus({ preventScroll: true }); };
/** The calendar goes to a day; what is outside min and max is not reached. */
const go = (el, day) => { const { least, most } = both(el); Object.assign(open.get(el), { at: calendar.within(day, least, most), over: null }); draw(el); };
function begin(el) {
  const { from, to, least, most } = both(el);
  open.set(el, { at: calendar.within(from.value || to.value || calendar.today(), least, most), first: null, over: null });
  draw(el);
}
/** One press is the first day, the next one the last. Who presses them the other way round has picked the same days. */
function pick(el, day, root) {
  const state = open.get(el);
  if (!state.first) { state.first = day; return go(el, day); }
  const [from, to] = [state.first, day].sort(), two = both(el), does = send(el, { from, to });
  hide(named(el, 'box'));
  if (!does || !free(el)) return;
  const changed = [[two.from, from], [two.to, to]].filter(([input, value]) => input.value !== value);
  // both are there before the app hears of one
  for (const [input, value] of changed) input.value = value;
  order(el);
  for (const [input, value] of changed) for (const type of ['input', 'change']) {
    const now = input.isConnected ? input : input.id && root.getElementById(input.id);
    if (!now) continue;
    // an app that drew the part again when it heard the first day has the old last day in it. In an input that is the same, another day is one that the app wrote
    if (type === 'input' && now !== input) now.value = value;
    now.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
  }
}
const fieldOf = (el, input) => ['from', 'to'].find(name => inputOf(el, name) === input);
/** Before the field looks at it: is the pair right? */
const listen = el => { if (heard.has(el)) return; heard.add(el); for (const type of ['input', 'change', 'invalid']) el.addEventListener(type, e => { if (fieldOf(el, e.target)) order(el); }, true); };
const partOfBox = box => box.matches?.(BOX) && box.closest(`[data-part="${PART}"]`);
/** A first day that changes can make the last one right or wrong, and that one hears nothing. */
const next = late => e => { const el = partOf(e, PART); if (el && fieldOf(el, e.target) === 'from' && inputOf(el, 'to')?.value) judge(named(el, 'to'), late); };

define(PART, {
  sync(el, root) {
    const box = named(el, 'box'), button = named(el, 'opener'), head = named(el, 'name'), said = box && named(box, 'said');
    order(el);
    give(el, 'role', 'group');
    if (head && !el.hasAttribute('aria-label')) give(el, 'aria-labelledby', idOf(head, root));
    if (!box || !button) return;
    give(button, 'popovertarget', idOf(box, root));
    give(button, 'aria-haspopup', 'dialog');
    // and not isOpen(): this can run between the word that it opens and the opening
    set(button, 'aria-expanded', open.has(el));
    // a fieldset that is off has the button off by itself, and says nothing when it goes on
    const two = both(el);
    set(button, 'aria-disabled', !two || [two.from, two.to].some(input => input.disabled || input.readOnly));
    give(box, 'role', 'dialog');
    if (said) { give(said, 'role', 'status'); give(box, 'aria-describedby', idOf(said, root)); }
    draw(el);
    // the app drew the days again, and the one with the focus went
    if (open.get(el)?.on && isOpen(box) && (!root.activeElement || root.activeElement === document.body)) focus(el);
  },
  // with data-controlled too: a wrong pair does not go out
  opens(el) { for (const part of within(el, `[data-part="${PART}"]`)) { listen(part); order(part); } },
  on: {
    ...shared,
    input: next(false),
    change: next(true),
    // what is in the form, core.js brings in line itself
    reset({ target }) { setTimeout(() => outside(target, `[data-part="${PART}"]`).forEach(order)); },
    beforetoggle(e, root) {
      const el = partOfBox(e.target);
      shared.beforetoggle(e, root);
      if (!el || e.defaultPrevented) return;
      if (e.newState !== 'open') return void open.delete(el);
      if (isOpen(e.target)) return;
      begin(el);
      came.delete(el);
      // the browser gives the focus to it as it opens, and to the first one that has the word: "toggle", which takes it away, can come after the next opening
      for (const button of all(el, '[data-el="day"][autofocus]')) button.removeAttribute('autofocus');
      const table = named(el, 'days');
      if (table) calendar.buttonOf(table, open.get(el).at)?.setAttribute('autofocus', '');
    },
    // closed, and the focus is back in the field: "toggle" comes later and gives it no second time
    focusin(e) { const el = partOf(e, PART), state = el && open.get(el); if (el && !state && e.target === came.get(el)) came.delete(el); if (state) state.on = !!e.target.closest('[data-el="day"]'); },
    toggle(e, root) {
      shared.toggle(e, root);
      const el = partOfBox(e.target), field = el && came.get(el);
      if (field && e.newState === 'closed') { came.delete(el); if (root.activeElement === named(el, 'opener')) field.focus({ preventScroll: true }); }
      if (el) for (const button of all(el, '[data-el="day"][autofocus]')) button.removeAttribute('autofocus');
    },
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART), button = el && open.has(el) && !e.defaultPrevented && e.target.closest('[data-el="before"], [data-el="after"], [data-el="day"]');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      if (button.dataset.el === 'day') return pick(el, button.value, root);
      go(el, calendar.plusMonths(open.get(el).at, button.dataset.el === 'after' ? 1 : -1));
    },
    keydown(e) {
      const el = partOf(e, PART);
      if (!el || e.defaultPrevented || e.isComposing) return;
      if (open.has(el) && e.target.closest('[data-el="day"]')) {
        const day = calendar.goal(e, open.get(el).at, named(el, 'days'));
        if (day) { e.preventDefault(); go(el, day); focus(el); }
      } else if (fieldOf(el, e.target) && e.key in STEPS && e.altKey === (STEPS[e.key] === 'Alt') && !e.ctrlKey && !e.metaKey && !e.shiftKey && named(el, 'opener') && free(el)) {
        // the keys that open the calendar of the browser open this one
        e.preventDefault();
        if (show(named(el, 'box'), named(el, 'opener'))) came.set(el, e.target);
      }
    },
    // the days up to the mouse show what the second press would take
    pointerover(e) {
      const el = partOf(e, PART), state = el && open.get(el), button = e.target.closest?.('[data-el="day"]');
      if (!state?.first || e.pointerType !== 'mouse') return;
      const day = button?.getAttribute('aria-disabled') === 'false' ? button.value : null;
      if (day !== state.over) { state.over = day; draw(el); }
    },
  },
  gone(el) { open.delete(el); came.delete(el); },
});
