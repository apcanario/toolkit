// Month: the days of one month to pick one from. The value, min and max are those of a native date input: its own, which nobody sees, or that of the `date` round it. So it goes with the form, and a reset brings it back.
// Here: which month is in view, and one press that takes a day. The days, their names and their keys are of calendar.js, and date-range has the same.
// Read on 2026-12-29: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/ and https://www.w3.org/WAI/ARIA/apg/patterns/grid/ . The rule: parts/month.json.
import { afterReset, all, define, give, idOf, isControlled, isOff, named, partOf, send, set, within } from './core.js';
import * as calendar from './calendar.js';
import { outside, withSets } from './entry.js';

const PART = 'month', MINE = `[data-part="${PART}"]`, DAY = '[data-el="day"]';
const views = new WeakMap(); // part -> { at: the day that Tab reaches, and its month is in view; want: the same, before min and max; value: the one that was drawn; on: the button of the day that has the focus }
/** The `date` round it, if there is one: then the value is of that one. */
const ownerOf = el => el.closest('[data-part="date"]') ?? el;
const inputOf = el => named(el, 'input') ?? named(ownerOf(el), 'input');
const can = input => !!input && !input.matches(':disabled') && !input.readOnly;
const nowhere = root => (!root.activeElement || root.activeElement === document.body) && [null, document.body, root.host].includes(document.activeElement);
const offOf = el => calendar.offOf(el.dataset.off);
/** Is this day one that the app gives to nobody? */
export const isTaken = (el, day) => offOf(el)(day);

/** Bring the days in line with the value. anew: the month in view is that of the value again. */
export function show(el, anew = false) {
  const input = inputOf(el), table = named(el, 'days');
  if (!input || !table) return;
  const { value, min: least, max: most } = input, was = views.get(el), view = was ?? { on: null };
  // another value, from a person or from the app: its month comes into view
  if (!was || anew || value !== was.value) view.want = value || (anew || !was ? calendar.today() : was.at);
  Object.assign(view, { at: calendar.within(view.want, least, most), value });
  views.set(el, view);
  calendar.draw(table, named(el, 'title'), { at: view.at, from: value, least, most, one: true, taken: offOf(el), still: !can(input) });
  for (const [name, way] of [['before', -1], ['after', 1]]) { const button = named(el, name); if (button) set(button, 'aria-disabled', input.matches(':disabled') || calendar.atEnd(view.at, way, least, most)); }
}
/** The button of the day that Tab reaches. */
export const stopOf = el => { const table = named(el, 'days'), view = views.get(el); return table && view ? calendar.buttonOf(table, view.at) : undefined; };

/** Another day gets the stop. When its month is another one the app hears it first: it can write which days of that month are not free. */
function go(el, day) {
  const view = views.get(el), { min, max } = inputOf(el), at = calendar.within(day, min, max), month = at.slice(0, 7);
  if (month !== view.at.slice(0, 7) && !send(el, { month }) && !isControlled(el)) return;
  if (!el.isConnected || views.get(el) !== view) return;
  view.want = at;
  show(el);
}
function pick(el, day, root) {
  const input = inputOf(el), { id } = input;
  if (!can(input) || input.value === day) return;
  const goes = send(el, { value: day }) && !isControlled(ownerOf(el));
  if (goes && el.isConnected) {
    input.value = day;
    show(el);
    // the browser says nothing of what a script writes: the field, the form and the app hear it as if it was typed
    for (const type of ['input', 'change']) (input.isConnected ? input : id && root.getElementById(id))?.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
  }
  // the app drew the month again, and the focus went with the old one: the id of the input, or of the part, says which one is new
  const now = !el.isConnected && ((id && root.getElementById(id))?.closest(MINE) ?? (el.id && root.getElementById(el.id)));
  if (now && nowhere(root)) { show(now, true); stopOf(now)?.focus({ preventScroll: true }); }
}
const sets = withSets(MINE, el => { if (!isControlled(el)) show(el); });

define(PART, {
  sync(el, root) {
    const title = named(el, 'title');
    give(el, 'role', 'group');
    if (title && !el.hasAttribute('aria-label')) give(el, 'aria-labelledby', idOf(title, root));
    sets(el);
    show(el);
    // the app drew the days again, and the one with the focus went
    const held = views.get(el)?.on;
    if (held && !held.isConnected && nowhere(root)) stopOf(el)?.focus({ preventScroll: true });
  },
  // with data-controlled the app writes the value, and the days are drawn here all the same
  opens(el) { for (const part of within(el, MINE)) if (isControlled(part)) show(part); },
  on: {
    // the month of the value comes back into view too, when a person had only looked at others
    reset(e) { const { target } = e; afterReset(e, () => { for (const el of [...all(target, MINE), ...outside(target, MINE)]) show(el, true); }); },
    focusin(e) { const view = views.get(partOf(e, PART)); if (view) view.on = e.target.closest(DAY); },
    // to nowhere, with a press on the page: a day that the app draws later takes no focus. When the day itself went, sync() was here before this
    focusout(e, root) { const view = views.get(partOf(e, PART)), day = e.target; if (view) setTimeout(() => { if (view.on === day && root.activeElement !== day) view.on = null; }); },
    click(e, root) {
      const el = partOf(e, PART), button = el && views.has(el) && !e.defaultPrevented && e.target.closest(`[data-el="before"], [data-el="after"], ${DAY}`);
      if (!button || isOff(button)) return;
      if (button.dataset.el !== 'day') return go(el, calendar.plusMonths(views.get(el).at, button.dataset.el === 'after' ? 1 : -1));
      views.get(el).want = button.value;
      pick(el, button.value, root);
      if (el.isConnected) show(el);
    },
    keydown(e) {
      const el = partOf(e, PART);
      if (!el || !views.has(el) || e.defaultPrevented || e.isComposing || !e.target.closest(DAY)) return;
      const day = calendar.goal(e, views.get(el).at, named(el, 'days'));
      if (!day) return;
      e.preventDefault();
      go(el, day);
      stopOf(el)?.focus();
    },
  },
  gone(el) { views.delete(el); },
});
