// Huge table: a frame round `work-table`, or round `pick-rows` with one in it, for thousands of rows. The app draws the rows that one sees, and some before and after them; the room of all others is kept, so the bar at the side is that of the whole list.
// Which rows: the library says it, {rows}, and each row that the app draws has its place in the list in data-at. The row with the focus is always among them, also when it is out of view: so the focus is never lost, and an arrow goes on from there.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/practices/grid-and-table-properties/ (aria-rowcount and aria-rowindex, with the head as row 1), table/ and grid/. The rule: parts/huge-table.json.
import { all, define, isControlled, partOf, send, set } from './core.js';
import { comeIn as comeToTick } from './pick-rows.js';
import { beside, comeIn as comeToAct, giveBack, nowhere } from './work-table.js';

const PART = 'huge-table', AHEAD = 24, NEAR = 8, MOST = 200; // rows: drawn before and after what one sees, the least of them before new ones are asked for, and the most at one time, when nobody gave the box a height
const TICK = 'tbody [data-tick] input', ACT = 'tbody [data-act] button';
const boxOf = el => beside(el, '[data-part="table"]'), gridOf = el => beside(el, '[data-el="grid"]'), bodyOf = el => gridOf(el)?.tBodies[0];
const placeOf = row => Number(row.dataset.at), totalOf = el => Math.max(0, Math.floor(Number(el.dataset.total)) || 0);
const rowsOf = el => [...bodyOf(el)?.rows ?? []].filter(row => row.dataset.at !== undefined);
const rowAt = (el, at) => rowsOf(el).find(row => placeOf(row) === at);
const clamp = (n, least, most) => Math.max(least, Math.min(n, most));
/** Of each part: how high a row is, the place at the top of the box with its part of a row, what was asked for, and the row that a key wants and that is still on its way. */
const worlds = new WeakMap(), worldOf = el => { if (!worlds.has(el)) worlds.set(el, { high: 0, top: 0, asked: '', want: null }); return worlds.get(el); };

/** Where the rows begin in the box, how much of it the head covers, and how high it is. */
function room(el) {
  const box = boxOf(el), head = gridOf(el).tHead.offsetHeight;
  return { box, head, start: bodyOf(el).getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientTop + box.scrollTop - head, high: box.clientHeight };
}
/** The first and the last row that one sees, in full or in part. */
function view(el) {
  const { box, head, start, high } = room(el), w = worldOf(el), most = totalOf(el) - 1, top = Math.max(0, (box.scrollTop - start) / w.high);
  const first = clamp(Math.floor(top + .01), 0, most);
  return { top, first, last: clamp(Math.ceil((box.scrollTop - start + high - head) / w.high - .01) - 1, first, Math.min(most, first + MOST)) };
}
/** How high a row is, from one that has no room to keep. */
function measure(el) {
  const row = rowsOf(el).find(one => !one.hasAttribute('data-gap')), high = row?.getBoundingClientRect().height;
  return high || 0;
}
/** The room of the rows that are not here: before the first, after the last, and under a row that the next one does not follow. And what a screen reader hears of all of them. */
function lay(el) {
  const rows = rowsOf(el), body = bodyOf(el), w = worldOf(el), total = totalOf(el), keep = (name, count) => { const v = `${Math.max(0, count) * w.high}px`; if (body.style.getPropertyValue(name) !== v) body.style.setProperty(name, v); };
  if (!body) return;
  w.high ||= measure(el);
  rows.forEach((row, i) => {
    const gap = i + 1 < rows.length ? placeOf(rows[i + 1]) - placeOf(row) : 1;
    if (gap > 1) { row.setAttribute('data-gap', ''); row.style.height = `${gap * w.high}px`; } else if (row.hasAttribute('data-gap')) { row.removeAttribute('data-gap'); row.style.removeProperty('height'); }
    if (!isControlled(el)) set(row, 'aria-rowindex', placeOf(row) + 2);
  });
  keep('--before', rows.length ? placeOf(rows[0]) : 0); keep('--after', rows.length ? total - 1 - placeOf(rows.at(-1)) : 0);
  if (isControlled(el)) return;
  set(gridOf(el), 'aria-rowcount', total + 1);
  const head = gridOf(el).tHead?.rows[0];
  if (head) set(head, 'aria-rowindex', 1);
}

/** The row that has the focus, or whose menu is open. */
const heldOf = el => { const at = el.getRootNode().activeElement; return rowsOf(el).find(row => row.contains(at) || row.querySelector('[aria-expanded="true"]')); };
const controlOf = (row, kind) => { const one = row?.querySelector(kind); return one && !one.disabled ? one : null; };
const kindOf = control => control?.matches(TICK) ? TICK : control?.matches(ACT) ? ACT : null;
/** The app is asked for the rows of now. fresh: the list is another one, so those that are here count no more. */
function ask(el, fresh = false) {
  const w = worldOf(el), total = totalOf(el), rows = rowsOf(el), here = new Set(rows.map(placeOf));
  if (!boxOf(el) || !bodyOf(el)) return;
  let wanted = [];
  if (total && !w.high) wanted = Array.from({ length: Math.min(total, AHEAD) }, (_, i) => i);
  else if (total) {
    const { first, last } = view(el), all = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
    if (!fresh && all(Math.max(0, first - NEAR), Math.min(total - 1, last + NEAR)).every(at => here.has(at))) return;
    const held = heldOf(el);
    wanted = [...new Set([...all(Math.max(0, first - AHEAD), Math.min(total - 1, last + AHEAD)), ...held && placeOf(held) < total ? [placeOf(held)] : []])].sort((a, b) => a - b);
  }
  const words = wanted.join();
  if (!fresh && words === w.asked) return; // the app is still at work on them
  w.asked = words;
  const root = el.getRootNode(), at = root.activeElement, held = rows.find(row => row.contains(at)), kind = held && kindOf(at), place = held && placeOf(held), value = at?.value, had = w.high;
  send(el, { rows: wanted, fresh });
  if (!el.isConnected) return;
  lay(el);
  // an app that writes all rows anew takes the focus with them: the same row has it again, or the one in its place in the list, and nothing moves. When that one is still on its way, it is waited for
  if (kind && !at.isConnected && nowhere(root)) {
    const now = rowsOf(el), row = now.find(one => one.querySelector(kind)?.value === value) ?? now.find(one => placeOf(one) === Math.min(place, total - 1));
    if (controlOf(row, kind)) giveBack(el, controlOf(row, kind)); else if (total) w.want = { at: Math.min(place, total - 1), kind, way: 1, lost: true };
  }
  // now one knows how high a row is
  if (!had && w.high) ask(el);
}

/** The first one that one sees all of: the Tab key comes in there, when the row of before is out of view. */
function door(el) {
  if (heldOf(el) || isControlled(el) || !worldOf(el).high) return;
  const { top, last } = view(el), row = rowAt(el, Math.min(Math.ceil(top - .01), last));
  if (!row) return;
  const inView = stop => { const at = stop && placeOf(stop.closest('tr')); return at >= Math.floor(top) && at <= last; };
  for (const [kind, name, come] of [[TICK, 'pick-rows', comeToTick], [ACT, 'work-table', comeToAct]]) {
    const part = el.querySelector(`[data-part="${name}"]`), stop = all(el, kind).find(one => one.getAttribute('tabindex') === '0');
    if (part && stop && !inView(stop)) come(part, row);
  }
}
/** "401 to 420 of 10,000", in the words of the app and the digits of the page. */
function tell(el) {
  const place = beside(el, '[data-el="place"]'), words = place?.dataset.text, w = worldOf(el), total = totalOf(el);
  if (!words) return;
  const { first, last } = total && w.high ? view(el) : { first: -1, last: -1 }, own = el.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || undefined;
  const digits = n => { try { return n.toLocaleString(own); } catch { return String(n); } }; // a language that the browser cannot read
  const text = total ? words.replace(/\{(from|to|total)\}/g, (_, name) => digits({ from: first + 1, to: last + 1, total }[name])) : '';
  if (place.textContent !== text) place.textContent = text;
}
/** Another place, or another size: the rows for it, and what is said of it. */
function look(el) {
  const w = worldOf(el), high = measure(el);
  // the rows got higher or lower, for a finger or for a mouse: the same row stays at the top
  if (high && w.high && Math.abs(high - w.high) > .01) { w.high = high; lay(el); const { box, start } = room(el); if (w.top) box.scrollTop = start + w.top * high; }
  ask(el);
  if (w.high && totalOf(el)) w.top = view(el).top;
  if (!isControlled(el)) tell(el);
  door(el);
}
/** The box goes as far as it must, and no further: the row is there in full. */
function show(el, at, middle = false) {
  const { box, head, start, high } = room(el), w = worldOf(el), top = start + at * w.high, space = high - head;
  if (middle) box.scrollTop = top - Math.max(0, space - w.high) / 2;
  else if (top < box.scrollTop) box.scrollTop = top;
  else if (top + w.high > box.scrollTop + space) box.scrollTop = top + w.high - space;
  look(el);
}
const inSight = (el, at) => { const { top, first, last } = view(el), { box, head, start, high } = room(el), w = worldOf(el); return at >= first && at <= last && at >= top - .01 && start + (at + 1) * w.high <= box.scrollTop + high - head + 1; };
/** To this row by key; past one that is off, in the same way. A row that is still on its way gets the focus when it is there. */
function go(el, at, kind, way) {
  const w = worldOf(el), most = totalOf(el) - 1;
  if (at === 0 || at === most) way = at ? -1 : 1; // no row comes after it
  show(el, at);
  for (let to = at; to >= 0 && to <= most; to += way) {
    const row = rowAt(el, to);
    if (!row || row.getAttribute('aria-busy') === 'true') { w.want = { at: to, kind, way, lost: false }; return; }
    const control = controlOf(row, kind);
    if (control) { w.want = null; show(el, to); control.focus(); return; }
  }
}
/** The row that a key wanted is there now. Who went elsewhere meanwhile is not called back. */
function arrive(el) {
  const w = worldOf(el), { want } = w, root = el.getRootNode(), at = root.activeElement;
  if (!want) return;
  // lost: its row went, and work-table gave the focus to the box
  if (!(want.lost ? nowhere(root) || at === boxOf(el) : el.contains(at) && kindOf(at))) { w.want = null; return; }
  const row = rowAt(el, want.at);
  if (!row || row.getAttribute('aria-busy') === 'true') return;
  w.want = null;
  go(el, want.at, want.kind, want.way);
}

/** The list is another one: longer, shorter, or in another order. The app is asked for its rows again. top: from the first row on. */
export function showRows(el, total = totalOf(el), { top = false } = {}) {
  const w = worldOf(el);
  set(el, 'data-total', total);
  w.want = null;
  if (top) { w.top = 0; if (boxOf(el)) boxOf(el).scrollTop = 0; }
  lay(el);
  ask(el, true);
  look(el);
}
/** To the row with this place in the list: it stands in the middle. */
export function goToRow(el, at) { if (totalOf(el)) show(el, clamp(at, 0, totalOf(el) - 1), true); }
/** For an app with no framework: put the rows in that were asked for. make(at) gives a tr; those that are here stay where they are, so nothing loses the focus. */
export function putRows(el, { rows, fresh }, make) {
  const body = bodyOf(el), here = new Map(fresh ? [] : rowsOf(el).map(row => [placeOf(row), row])), next = rows.map(at => { const row = here.get(at) ?? make(at); set(row, 'data-at', at); return row; }), stay = new Set(next);
  for (const row of [...body.rows]) if (!stay.has(row)) row.remove();
  let spot = body.firstElementChild;
  for (const row of next) if (row === spot) spot = spot.nextElementSibling; else body.insertBefore(row, spot);
}

const seen = new WeakSet(), waits = new Set();
let sizes, frame = 0;
function watch(el) {
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) if (target.isConnected) waits.add(partOf({ target }, PART)); else { sizes.unobserve(target); seen.delete(target); }
    cancelAnimationFrame(frame);
    // in the next frame, as in work-table: a new size inside this answer would be a second one
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) look(one); waits.clear(); });
  });
  const box = boxOf(el);
  for (const one of [box, gridOf(el)]) if (one && !seen.has(one)) { seen.add(one); sizes.observe(one); if (one === box) box.addEventListener('scroll', () => { const now = partOf({ target: box }, PART); if (now) look(now); }, { passive: true }); }
}

define(PART, {
  // which rows one sees is measured with data-controlled too: that is no state
  strokes(el) { watch(el); lay(el); ask(el); arrive(el); },
  sync(el) { tell(el); door(el); },
  on: {
    focusin(e) { const el = partOf(e, PART); if (el && kindOf(e.target)) worldOf(el).want = null; },
    // a person who scrolls or presses goes nowhere else a second later
    wheel(e) { const el = partOf(e, PART); if (el) worldOf(el).want = null; },
    pointerdown(e) { const el = partOf(e, PART); if (el) worldOf(el).want = null; },
    // the head sorts: the rows that are here are some of the list, so the app sorts it, and is asked for the first ones
    partchange(e) {
      const el = partOf(e, PART), { column, order } = e.detail ?? {};
      if (!el || e.defaultPrevented || e.target !== boxOf(el) || order === undefined || isControlled(e.target)) return;
      e.preventDefault();
      const heads = isControlled(el) ? [] : [...gridOf(el).tHead.rows[0].cells];
      for (const head of heads) if (head === heads[column]) head.setAttribute('aria-sort', order); else head.removeAttribute('aria-sort');
      // when all who listen have heard it
      queueMicrotask(() => { if (el.isConnected) showRows(el, totalOf(el), { top: true }); });
    },
  },
});

// Before pick-rows and work-table hear the key: they know the rows that are here, and not those of the list
globalThis.addEventListener?.('keydown', e => {
  const target = e.composedPath()[0], kind = target.nodeType === 1 && kindOf(target), el = kind && partOf({ target }, PART);
  if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const w = worldOf(el), most = totalOf(el) - 1, here = placeOf(target.closest('tr')), at = w.want?.at ?? here, page = Math.max(1, Math.floor((room(el).high - room(el).head) / w.high) - 1);
  if (e.shiftKey) {
    // a row more, with Shift: pick-rows ticks it. The next one that is not off must be here
    if (['ArrowDown', 'ArrowUp'].includes(e.key) && kind === TICK) { 
      const way = e.key === 'ArrowDown' ? 1 : -1, isOffAt = at => { const row = rowAt(el, at); return row && row.getAttribute('aria-busy') !== 'true' && !controlOf(row, kind); };
      let to = here + way;
      for (; to >= 0 && to <= most; to += way) { show(el, to); if (!isOffAt(to)) break; }
      if (!controlOf(rowAt(el, to), kind)) e.preventDefault();
    }
    return;
  }
  const to = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + page, PageUp: at - page, Home: 0, End: most }[e.key];
  if (to !== undefined) { e.preventDefault(); if (clamp(to, 0, most) !== here) go(el, clamp(to, 0, most), kind, ['ArrowDown', 'PageDown', 'Home'].includes(e.key) ? 1 : -1); else show(el, here); return; }
  // nobody ticks a row, or opens its menu, that is out of view
  if ([' ', 'Enter'].includes(e.key) && !inSight(el, here)) show(el, here);
}, true);
