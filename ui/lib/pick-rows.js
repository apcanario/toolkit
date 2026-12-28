// Pick rows: a frame round `work-table`, for rows that a person ticks: one, some with Shift, all on this page, all of the list. What is ticked stays when the rows are sorted, or are those of another page.
// What is ticked is in a hidden field, one value on each line, and not in the ticks: a row that is not in the page has none. How many is said by `act-on-many`, and so is what can be done.
// Read on 2026-12-27: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/ (the mixed one), listbox/ and grid/ (the keys for some and for all). The rule: parts/pick-rows.json.
import { all, define, give, isControlled, isSeen, partOf, send, set, sync } from './core.js';
import './act-on-many.js';
import { beside, nowhere } from './work-table.js';

const PART = 'pick-rows', TICK = '[data-tick] input', PAGE = 10; // PAGE: rows for one PageDown, as in work-table
// not what stands in a row that is open (open-rows): a part there can have a value of its own
const named = (el, name) => beside(el, `[data-el="${name}"]`), barOf = el => beside(el, '[data-part="act-on-many"]');
/** The ticks that a person can press now: not of a row that the app hides, not one that is off. */
const ticksOf = el => all(el, `tbody ${TICK}`).filter(tick => !tick.disabled && !tick.closest('tr').hidden);
/** Of each part: the tick that the Tab key stops at, its place in the rows, the row of the last press, and if Shift was held. */
const worlds = new WeakMap(), worldOf = el => { if (!worlds.has(el)) worlds.set(el, { stop: null, at: 0, last: null, shift: false }); return worlds.get(el); };
/** The part with the focus on a tick. */
let holder = null;

/** The state: all of the list but these, or these. It is no question of how many the list has: what was taken out is never read as ticked. */
const stateOf = el => ({ all: !!named(el, 'entire')?.checked, listed: new Set(named(el, 'value').value.split('\n').filter(Boolean)) });
const told = (el, { all, listed }) => ({ all, values: all ? [] : [...listed], except: all ? [...listed] : [], count: all ? Math.max(0, (Number(el.dataset.total) || 0) - listed.size) : listed.size });
/** What is ticked: {all, values, except, count}. all: the whole list but `except`, also what is not in the page. */
export const picksOf = el => told(el, stateOf(el));

/** The box in the head: all on this page, some, none. */
function lead(el) {
  const ticks = ticksOf(el), on = ticks.filter(tick => tick.checked).length;
  for (const one of all(el, `thead ${TICK}`)) { one.checked = on > 0 && on === ticks.length; one.indeterminate = on > 0 && on < ticks.length; }
  return on > 0 && on === ticks.length;
}
/** One stop of the Tab key for all ticks. A row that went gives it to the same row, drawn again, or to the one in its place. */
function rove(el, root) {
  const w = worldOf(el), ticks = ticksOf(el), old = w.stop, at = root.activeElement;
  w.stop = (ticks.includes(old) ? old : old && ticks.find(tick => tick.value === old.value) || ticks[Math.min(w.at, ticks.length - 1)]) ?? null;
  w.at = Math.max(0, ticks.indexOf(w.stop));
  for (const tick of ticks) set(tick, 'tabindex', tick === w.stop ? 0 : -1);
  if (holder !== el || !nowhere(root) && !(at?.matches(`tbody ${TICK}`) && el.contains(at) && !ticks.includes(at))) return;
  if (w.stop) return w.stop.focus();
  // no row is left: what stands in their place
  const none = named(el, 'none'), box = named(el, 'table');
  if (none && isSeen(none)) { give(none, 'tabindex', -1); none.focus({ preventScroll: true }); } else box?.focus({ preventScroll: true });
}
function draw(el, root) {
  const state = stateOf(el), bar = barOf(el), { count } = told(el, state);
  // a row that is off is not part of "all": the app leaves it out
  for (const tick of all(el, `tbody ${TICK}`)) { const on = state.listed.has(tick.value) !== state.all && !(state.all && tick.disabled); if (tick.checked !== on) tick.checked = on; }
  const page = lead(el);
  rove(el, root);
  if (!bar) return;
  // the line has nothing to press any more: the focus goes back to the rows
  if (!count && bar.contains(root.activeElement)) worldOf(el).stop?.focus();
  const more = page && !!named(el, 'entire') && Number(el.dataset.total) > count;
  if (bar.hasAttribute('data-offer') !== more) bar.toggleAttribute('data-offer', more);
  set(bar, 'data-count', count);
  sync(bar);
}
function write(el, { all, listed }) {
  const entire = named(el, 'entire');
  if (all && !entire) return; // nothing carries it
  if (entire) entire.checked = all;
  named(el, 'value').value = [...listed].join('\n');
  draw(el, el.getRootNode());
}
/** Tick these and no others, or all of the list but these. In code: no event. With nothing said: none. */
export function pick(el, values = [], { all = false } = {}) { write(el, { all, listed: new Set(values) }); }
/** The app is asked first. */
function change(el, next, detail) {
  // all of it but all of it is nothing
  if (next.all && next.listed.size >= Number(el.dataset.total)) next = { all: false, listed: new Set() };
  if (send(el, { ...told(el, next), ...detail })) write(el, next);
}
function take(el, ticks, on, row = null) {
  const { all, listed } = stateOf(el), was = listed.size;
  for (const { value } of ticks) if (on !== all) listed.add(value); else listed.delete(value);
  if (listed.size !== was) change(el, { all, listed }, { on, row });
}
/** Is there a wish? Also one for all of a list whose number the app does not say now. */
const some = el => { const { all, listed } = stateOf(el); return all || listed.size > 0; };
const none = el => { if (some(el)) change(el, { all: false, listed: new Set() }, { on: false, row: null }); };

define(PART, {
  sync: draw,
  on: {
    focusin(e) {
      const el = partOf(e, PART), own = e.target.closest?.(`tbody ${TICK}`), tick = own ?? e.target.closest?.('[data-act], [data-tick]')?.parentElement.querySelector(`tbody ${TICK}`), w = el && worldOf(el);
      holder = el && own ? el : null;
      // from the button of a row Shift and Tab go to the tick of the same row, and from the arrow of open-rows Tab does
      if (!el || !tick || tick.disabled || tick === w.stop || isControlled(el)) return;
      if (w.stop) set(w.stop, 'tabindex', -1);
      set(tick, 'tabindex', 0);
      w.stop = tick; w.at = ticksOf(el).indexOf(tick);
    },
    // as in work-table: a person let go, or the app took the row
    focusout(e, root) { if (!e.relatedTarget && partOf(e, PART) === holder) setTimeout(() => { if (nowhere(root)) holder = null; }); },
    keydown(e) {
      const el = partOf(e, PART), tick = e.target.closest?.(TICK), { key, shiftKey } = e;
      if (!el || !tick || e.defaultPrevented || e.altKey) return;
      const w = worldOf(el), ticks = ticksOf(el), at = ticks.indexOf(tick);
      if (key === ' ') w.shift = shiftKey;
      else if ((e.ctrlKey || e.metaKey) && !shiftKey && key.toLowerCase() === 'a') { e.preventDefault(); take(el, ticks, true); }
      else if (e.ctrlKey || e.metaKey) return;
      // with nothing ticked the key is that of the dialog round it
      else if (key === 'Escape') { if (some(el)) { e.preventDefault(); none(el); } }
      else {
        const to = { ArrowDown: at + 1, ArrowUp: at - 1, ...!shiftKey && { PageDown: at + PAGE, PageUp: at - PAGE, Home: 0, End: ticks.length - 1 } }[key];
        if (to === undefined || at < 0) return;
        e.preventDefault();
        const goal = ticks[Math.max(0, Math.min(to, ticks.length - 1))];
        goal.focus();
        if (shiftKey) { w.last = goal.value; take(el, [tick, goal], true, goal.value); }
      }
    },
    // a click comes before its change, and the change does not know of Shift. The click of a key says it in Chromium; for a browser where it does not, the key said it before
    click(e) { const el = partOf(e, PART); if (el && e.target.closest(TICK)) { const w = worldOf(el); w.shift = e.shiftKey || !e.detail && w.shift; } },
    change(e) {
      const el = partOf(e, PART), tick = e.target.closest?.(TICK);
      if (!el || !tick) return;
      const w = worldOf(el), ticks = ticksOf(el), on = tick.checked, from = w.shift ? ticks.findIndex(one => one.value === w.last) : -1, at = ticks.indexOf(tick);
      w.shift = false;
      // back to what it was: the app may keep the state for itself
      tick.checked = !on; lead(el);
      if (at < 0) return take(el, ticks, on);
      w.last = tick.value;
      take(el, from < 0 ? [tick] : ticks.slice(Math.min(from, at), Math.max(from, at) + 1), on, tick.value);
    },
    // of the line: take all away, all of the list, or something to do with what is ticked
    partchange(e) {
      const el = partOf(e, PART), { clear, every, act, tool } = e.detail ?? {};
      if (!el || e.defaultPrevented || e.target !== barOf(el)) return;
      if (clear) none(el);
      else if (every && named(el, 'entire')) change(el, { all: true, listed: new Set() }, { on: true, row: null });
      else if (tool) send(el, { act, tool, ...picksOf(el) });
    },
  },
});
