// Picture row: pictures or cards beside each other, some in view and the rest one step away. The row is a list that the browser scrolls: by finger, by wheel, and with no script.
// The library adds the two buttons, the keys, and the words that say which ones are in view. It never moves by itself. The rule: parts/picture-row.json.
import { all, define, give, isControlled, named, partOf, send, set } from './core.js';
import { hideIt } from './said.js';

const PART = 'picture-row', CAN = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex="0"]', REST = 150, BEGIN = 800; // ms with no scroll: it stands still. The first step of it can come late on a slow machine
const views = new WeakMap(), itemsOf = el => all(el, '[data-el="item"]').filter(item => !item.hidden), fill = (text, words) => text.replace(/\{(\w+)\}/g, (all, name) => words[name] ?? all);
const viewOf = el => { if (!views.has(el)) views.set(el, { goal: null, tell: false, timer: 0, list: null }); return views.get(el); };
const stopOf = item => item?.matches(CAN) ? item : item?.querySelector(CAN);
const isRtl = el => getComputedStyle(el).direction === 'rtl';

/** The first and the last item in view, from 0, and how many have room. More than half of an item in view counts. */
function seen(el) {
  const items = itemsOf(el), box = named(el, 'list').getBoundingClientRect(), parts = items.map(item => { const r = item.getBoundingClientRect(); return (Math.min(r.right, box.right) - Math.max(r.left, box.left)) / r.width; });
  // with one in view there is a moment when none has its half: then the largest piece counts
  const least = Math.min(.5, Math.max(...parts) - 1e-6), from = Math.max(0, parts.findIndex(p => p > least)), to = Math.max(from, parts.findLastIndex(p => p > least));
  // from the step of one item to the next, and not from what is in view: between two places one more or one less is in view
  const [a, b] = items.map(item => item.getBoundingClientRect()), step = b ? Math.abs(b.left - a.left) : 0;
  return { items, from, to, room: step ? Math.max(1, Math.min(items.length, Math.round((named(el, 'list').clientWidth + step - a.width) / step))) : 1 };
}
const wordsOf = el => { const { items, from, to } = seen(el), { text, one } = named(el, 'at')?.dataset ?? {}; return fill((from === to && one) || text || '', { n: from + 1, from: from + 1, to: to + 1, all: items.length }); };

function draw(el) {
  const list = named(el, 'list');
  if (!list || isControlled(el) || !list.clientWidth) return;
  const { items, from, to } = seen(el), fits = list.scrollWidth - list.clientWidth < 2, words = wordsOf(el), place = named(el, 'at');
  hideIt(named(el, 'foot'), fits);
  if (place && place.textContent !== words) place.textContent = words;
  for (const [name, off] of [['before', from === 0], ['after', to >= items.length - 1]]) { const button = named(el, name); if (button) set(button, 'aria-disabled', off); }
  for (const [name, value] of [['--row-from', items.length ? from / items.length : 0], ['--row-part', items.length ? (to - from + 1) / items.length : 1]]) if (el.style.getPropertyValue(name) !== `${value}`) el.style.setProperty(name, value);
  // pictures that nobody can press: then the row itself is the stop of the keyboard, or no key reaches the rest
  const stop = !fits && !items.some(stopOf);
  if (stop && !list.hasAttribute('tabindex')) { list.tabIndex = 0; list.dataset.stop = ''; for (const name of ['aria-labelledby', 'aria-label']) if (el.hasAttribute(name)) give(list, name, el.getAttribute(name)); } else if (!stop && 'stop' in list.dataset) { delete list.dataset.stop; list.removeAttribute('tabindex'); }
}
/** It stands still: now the words are said, one time, and only when a button or a key moved it. */
function rest(el) {
  const v = viewOf(el), told = named(el, 'told');
  clearTimeout(v.timer);
  v.goal = null;
  draw(el);
  if (v.tell && told && !isControlled(el)) told.textContent = wordsOf(el);
  v.tell = false;
}
/** Where the row goes to, or stands: of two fast presses the second one counts from the first. */
const atOf = el => viewOf(el).goal ?? seen(el).from;
/** Bring the item with this number to the beginning of the row, or as far as it goes. Gives the part, or null when the app keeps the row where it is. */
function go(el, n, by) {
  const { items, room } = seen(el), first = Math.max(0, Math.min(n, items.length - room)), item = items[first], root = el.getRootNode(), { id } = el;
  if (!item || first === atOf(el)) return el;
  if (!send(el, { at: first + 1, item, by })) return null;
  // the app may have drawn all of it again in its listener
  const now = el.isConnected ? el : id && root.getElementById(id), to = now && itemsOf(now)[first];
  if (!to) return null;
  const list = named(now, 'list'), v = viewOf(now), a = to.getBoundingClientRect(), b = list.getBoundingClientRect(), s = getComputedStyle(list);
  const way = isRtl(list) ? a.right - (b.right - parseFloat(s.paddingRight)) : a.left - (b.left + parseFloat(s.paddingLeft));
  Object.assign(v, { goal: first, tell: by !== 'app' && by !== 'focus' });
  clearTimeout(v.timer); v.timer = setTimeout(() => rest(now), BEGIN);
  list.scrollBy({ left: way, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  return now;
}
/** Bring this item into view, if it is not: for your own code too. */
export function show(el, item, by = 'app') {
  const { items, room } = seen(el), n = items.indexOf(item), at = atOf(el);
  return n < 0 || (n >= at && n < at + room) ? el : go(el, n < at ? n : n - room + 1, by);
}

const sizes = globalThis.ResizeObserver && new ResizeObserver(records => { for (const { target } of records) { const el = target.closest(`[data-part="${PART}"]`); if (el) draw(el); } });
function listen(el) {
  const list = named(el, 'list'), v = viewOf(el);
  if (!list || v.list === list) return;
  if (v.list) sizes.unobserve(v.list);
  v.list = list;
  sizes.observe(list);
  // on the list itself: the event of a scroll does not go up
  list.addEventListener('scroll', () => { draw(el); clearTimeout(v.timer); v.timer = setTimeout(() => rest(el), REST); }, { passive: true });
  // a hand that takes the row has its own goal
  for (const type of ['pointerdown', 'wheel']) list.addEventListener(type, () => { v.goal = null; v.tell = false; }, { passive: true });
}

define(PART, {
  sync(el) { listen(el); draw(el); },
  gone(el) { const v = views.get(el); if (v?.list) sizes.unobserve(v.list); clearTimeout(v?.timer); views.delete(el); },
  on: {
    click(e, root) {
      const el = partOf(e, PART), button = el && e.target.closest('[data-el="before"], [data-el="after"]');
      if (!button || e.defaultPrevented) return; // at an end it goes nowhere, for go() knows the end
      const { room } = seen(el), focused = button === root.activeElement, now = go(el, atOf(el) + (button.dataset.el === 'after' ? room : -room), 'button');
      if (focused && now && now !== el) named(now, button.dataset.el)?.focus({ preventScroll: true });
    },
    keydown(e, root) {
      const el = partOf(e, PART), list = el && named(el, 'list'), item = el && e.target.closest('[data-el="item"]');
      if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.target !== list && !item) || e.target.matches('input, select, textarea, [contenteditable]')) return;
      const { items, room } = seen(el), next = isRtl(list) ? -1 : 1, from = item ? items.indexOf(item) : atOf(el);
      const to = { ArrowRight: from + next, ArrowLeft: from - next, Home: 0, End: items.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      if (!item) { go(el, to, 'key'); return; }
      // one with nothing to press is no stop: on to the next one that is
      let n = to;
      for (const way = e.key === 'Home' ? 1 : e.key === 'End' ? -1 : to - from; items[n] && !stopOf(items[n]);) n += way;
      const goal = items[n], now = goal && show(el, goal, 'focus');
      // the row brings it, softly: the browser would jump
      if (now) stopOf(itemsOf(now)[n])?.focus({ preventScroll: true });
    },
  },
});
