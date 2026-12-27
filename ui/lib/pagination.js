// Pagination: the pages of a long list. A step on and back, the numbers with a first and a last one, a field for a page that is far, and how many rows a page has. A list whose end nobody knows has no last number.
// The app writes the buttons; the library writes a number into each, hides those that it does not need, and makes no node. With more pages than places the row has always seven of them, or five where seven do not fit; the steps stand before them and never move.
// aria-current="page" is what WAI-ARIA 1.2 has for it, read on 2026-12-27. The rule: parts/pagination.json.
import { all, define, give, isControlled, isOff, named, partOf, redrawn, send, set, sync, write } from './core.js';

const PART = 'pagination', EACH = `[data-part="${PART}"]`, FEW = 5; // places in a narrow row
const sizeWas = new WeakMap(); // the select of the size -> what it said before a person changed it
const asked = new WeakMap(); // the part -> [what the question was, is the row narrow]: to ask again writes the numbers two times, and each time the answer would ask again
/** A list with no data-count goes on, and nobody knows how far. One with nothing in it has one page. */
const place = el => { const count = el.hasAttribute('data-count') ? Math.max(1, +el.dataset.count || 1) : Infinity; return { count, at: Math.min(Math.max(Math.trunc(+el.dataset.at) || 1, 1), count) }; };
const run = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
/** What stands in n places: numbers, and null for those that are left out. Never null for one page alone. */
export function places(at, count, n) {
  if (count <= n) return run(1, count);
  if (count === Infinity) return at < n ? [...run(1, at), null] : [1, null, ...run(at - n + 4, at), null];
  const half = (n + 1) / 2;
  if (at <= half) return [...run(1, n - 2), null, count];
  if (at > count - half) return [1, null, ...run(count - n + 3, count)];
  const side = (n - 5) / 2;
  return [1, null, ...run(at - side, at + side), null, count];
}
const show = (one, on) => { if (one && one.hidden === on) one.hidden = !on; };
/** The first page and the last one have their own buttons, so that a gap can stand beside each. */
function number(el, list, at) {
  const slots = all(el, '[data-el="page"]'), [before, after] = all(el, '[data-el="gap"]'), text = named(el, 'pages')?.dataset.text ?? '', last = list.lastIndexOf(null);
  const numbers = list.filter(one => one !== null), ends = last > 1 && last < list.length - 1 ? numbers.pop() : undefined; // what stands after the gap at the end
  const to = slots.map((_, i) => i === slots.length - 1 && ends !== undefined ? ends : numbers[i]);
  slots.forEach((slot, i) => {
    show(slot, to[i] !== undefined);
    if (to[i] === undefined) return;
    if (slot.textContent !== String(to[i])) slot.textContent = to[i];
    if (text) set(slot, 'aria-label', text.replace('{at}', to[i]));
    if (to[i] === at) set(slot, 'aria-current', 'page'); else slot.removeAttribute('aria-current');
  });
  show(before, list[1] === null);
  show(after, last > 1);
}
/** Do the steps and the numbers stand in one line, and does nothing stand out? */
function fits(el) {
  const pages = named(el, 'pages'), step = named(el, 'step'), r = pages.getBoundingClientRect(), s = step?.getBoundingClientRect(), all = el.getBoundingClientRect();
  return r.left >= all.left - .5 && r.right <= all.right + .5 && (!s?.width || r.top < s.bottom && s.top < r.bottom);
}
/** What stands round it: a part that is as wide as its numbers does not see that there is more room again. */
const around = el => el.parentElement ?? el.getRootNode().host;
function draw(el) {
  const { at, count } = place(el), pages = named(el, 'pages'), go = named(el, 'go'), field = go && named(go, 'input'), size = named(el, 'size'), text = el.dataset.text, n = all(el, '[data-el="page"]').length;
  const now = el.getRootNode().activeElement, held = now?.dataset?.el === 'page' && el.contains(now) ? now.textContent : null, inside = !!now && now !== el && el.contains(now);
  el.toggleAttribute('data-one', count === 1);
  for (const step of all(el, '[data-step]')) { const to = at + +step.dataset.step; set(step, 'aria-disabled', to < 1 || to > count); }
  if (pages && n) {
    // the room, the digits, and the size of a place: a face that comes in, the dense size
    const key = pages.getClientRects().length ? [el.clientWidth, around(el)?.clientWidth, count, String(at).length, named(pages, 'page').offsetWidth].join() : '', was = asked.get(el);
    let few = n > FEW && !!key && was?.[0] === key && was[1], list = places(at, count, few ? FEW : n);
    number(el, list, at);
    if (n > FEW && key && !few && !fits(el)) { few = true; number(el, list = places(at, count, FEW), at); }
    if (key) asked.set(el, [key, few]);
    // the button with the focus says another number now: the focus goes with its number, or to the page that is open
    if (held !== null) { const there = all(pages, '[data-el="page"]:not([hidden])'); (there.find(one => one.textContent === held) ?? there.find(one => one.hasAttribute('aria-current')))?.focus({ preventScroll: true }); }
    // a page that is far: only where some are left out, and one knows how many there are
    show(go, count < Infinity && list.includes(null));
  } else show(go, count > 1 && count < Infinity);
  if (field) {
    set(field, 'min', 1);
    if (count < Infinity) set(field, 'max', count); else field.removeAttribute('max');
    // the page is open, or nobody sees the field: a number in it that is wrong now would stop a form round it
    if (field.value && (go.hidden || +field.value === at)) field.value = '';
  }
  // with no known end there are no words for how many: none is better than those of the page before
  if (text) write(named(el, 'output'), count === Infinity && text.includes('{count}') ? '' : text.replace('{at}', at).replace('{count}', count));
  if (size) sizeWas.set(size, size.value);
  // what had the focus is gone: one page is left, or all pages are in the row now
  if (inside && !now.getClientRects().length) {
    const next = (el.hasAttribute('data-one') ? size : pages?.querySelector('[aria-current]')) ?? el;
    if (next === el) give(el, 'tabindex', -1);
    next.focus({ preventScroll: true });
  }
}
/** The part goes to a page, when the app does not say no. */
function turn(el, at, from, root, more) {
  const id = el.id, name = from.dataset.el, step = from.dataset.step, focused = from === root.activeElement, go = send(el, { at, ...more });
  if (redrawn(el, from, id, root, focused, now => name === 'page' ? now.querySelector('[data-el="page"][aria-current]') : now.querySelector(step ? `[data-step="${CSS.escape(step)}"]` : `[data-el="${name}"]`)) || !go) return false;
  el.dataset.at = at;
  sync(el);
  return true;
}
function jump(el, from, root) {
  const go = from.closest('[data-el="go"]'), field = go && named(go, 'input');
  if (!field) return;
  // the browser says what is wrong, in the language of the person
  if (!field.reportValidity()) return;
  if (!field.value) return field.focus();
  if (+field.value === place(el).at) field.value = ''; else turn(el, +field.value, from, root);
}

const seen = new WeakSet(), waits = new Set();
let sizes, frame = 0;
/** A new width: seven places, or five. In the next frame, for a new size inside this answer would be a second one, and the browser says so as an error. */
function watch(el) {
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) { if (target.isConnected) { const own = target.closest(EACH); for (const one of own ? [own] : all(target.shadowRoot ?? target, EACH)) waits.add(one); } else { sizes.unobserve(target); seen.delete(target); } }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected && !isControlled(one)) draw(one); waits.clear(); });
  });
  for (const one of [el, named(el, 'pages'), around(el)]) if (one && !seen.has(one)) { seen.add(one); sizes.observe(one); }
}

define(PART, {
  sync(el) { draw(el); watch(el); },
  on: {
    click(e, root) {
      const el = partOf(e, PART), button = el && e.target.closest('[data-step], [data-el="page"], [data-el="take"]');
      if (!button || isOff(button)) return;
      if (button.dataset.el === 'take') return jump(el, button, root);
      const { at } = place(el), to = button.dataset.step ? at + +button.dataset.step : +button.textContent;
      if (to !== at) turn(el, to, button, root);
    },
    keydown(e, root) {
      const el = partOf(e, PART);
      if (!el || e.key !== 'Enter' || e.isComposing || e.defaultPrevented || !e.target.matches('[data-el="go"] [data-el="input"]')) return;
      e.preventDefault(); // a form round it is not sent
      jump(el, e.target, root);
    },
    focusin({ target }) { if (target.matches?.(`[data-part="${PART}"] [data-el="size"]`)) sizeWas.set(target, target.value); },
    // another number of rows: the row that was the first one stays in view
    change(e, root) {
      const el = partOf(e, PART), size = e.target;
      if (!el || !size.matches('[data-el="size"]')) return;
      const was = sizeWas.get(size), rows = +size.value, first = (place(el).at - 1) * (+was || rows);
      if (!turn(el, Math.floor(first / rows) + 1, size, root, { size: rows }) && was !== undefined && size.isConnected && !isControlled(el)) size.value = was;
      sizeWas.set(size, size.value);
    },
  },
});
