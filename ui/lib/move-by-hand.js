// Move by hand: a person puts the rows of a list in another order. Each row has a handle: drag it, or press it and then the two buttons in the row, or press it by key and use the arrows. Each move is said.
// The rows step aside while one moves, so what one sees is the order that one gets. The app hears it one time, when the row is put down.
// Read on 2026-12-28: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html (two buttons do what the drag does), https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/ (Alt with an arrow),
// https://atlassian.design/components/pragmatic-drag-and-drop/accessibility-guidelines (the name, the old place and the new one are said; the focus stays at the handle). The rule: parts/move-by-hand.json.
import { all, define, give, isControlled, isOff, named, partOf, send, set } from './core.js';
import { noThrow } from './strokes.js';

const PART = 'move-by-hand', ROW = '[data-el="row"]', HANDLE = '[data-el="handle"]', STILL = 4, EDGE = 48, PACE = 12; // px: a press may tremble; so near an edge the page scrolls; so far in a frame
const rowsOf = el => all(el, ROW).filter(row => !row.hidden), rowOf = el => el.closest(ROW);
const valueOf = row => row.dataset.value ?? (row.id || named(row, 'name')?.textContent.trim());
/** The row in the hand: { el, root, row, was: the rows as they stood, from: its place then }. One in the whole page. */
let hand = null;
/** A pointer on a handle: { id, handle, y: now, from: where it came down, grab: px from the top of the row, on: it moves, frame }. */
let drag = null;
/** The handle with the focus: { el, id, value, at }. */
let last = null;
let skip = false, over = null; // the click that ends a drag is no press; the pointer whose drag Escape has ended, and that is still down

/** taken, text, put, back: the words of the app at the line that is heard. */
function say(el, words, row, from = 0, at = rowsOf(el).indexOf(row)) {
  const line = named(el, 'told'), text = line?.dataset[words];
  if (text !== undefined) line.textContent = text.replaceAll('{name}', () => named(row, 'name')?.textContent.trim() ?? '').replaceAll('{at}', at + 1).replaceAll('{total}', rowsOf(el).length).replaceAll('{from}', from + 1);
}
/** The others go round it: what moves in the page loses the focus, and the finger. */
function place(el, row, to) {
  const rows = rowsOf(el), at = rows.indexOf(row);
  if (to > at) row.before(...rows.slice(at + 1, to + 1)); else if (to < at) row.after(...rows.slice(to, at));
}
/** Where it was: after those that stood before it and are still there. */
const home = ({ el, row, was, from }) => { const before = new Set(was.slice(0, from)); place(el, row, rowsOf(el).filter(one => before.has(one)).length); };
function draw({ el, row }) {
  const at = rowsOf(el).indexOf(row), end = rowsOf(el).length - 1;
  for (const [name, off] of [['up', at === 0], ['down', at === end]]) { const button = named(row, name); if (button) set(button, 'aria-disabled', off); }
}
function take(el, row, root) {
  end(true);
  const was = rowsOf(el), handle = named(row, 'handle');
  hand = { el, root, row, was, from: was.indexOf(row) };
  set(row, 'data-held', '');
  set(handle, 'aria-pressed', true);
  draw(hand);
  handle.focus({ preventScroll: true });
}
/** To another place, or nothing when it is there. */
function step(to) {
  const { el, row } = hand, rows = rowsOf(el), goal = Math.max(0, Math.min(to, rows.length - 1));
  if (goal === rows.indexOf(row)) return false;
  place(el, row, goal);
  draw(hand);
  return true;
}
const tell = moved => { if (moved) say(hand.el, 'text', hand.row); };
const seeIt = row => row.scrollIntoView({ block: 'nearest' });

/** Out of the hand, with no word and no event. */
function open() {
  const { row } = hand, handle = named(row, 'handle');
  if (drag) { cancelAnimationFrame(drag.frame); if (drag.on) over = drag.id; drag = null; }
  row.removeAttribute('data-held');
  row.style.removeProperty('--by');
  if (handle) set(handle, 'aria-pressed', false);
  hand = null;
}
/** It is put down where it is (keep), or goes back to its place. */
function end(keep) {
  if (!hand) return;
  if (!hand.row.isConnected || !hand.el.contains(hand.row)) return open(); // the app drew it again: the new one is in nobody's hand
  const held = hand, { el, row, root, from } = held, at = rowsOf(el).indexOf(row), handle = named(row, 'handle');
  // the two buttons go, and what had the focus in the row stays in it
  if (row.contains(root.activeElement) && root.activeElement !== handle) handle.focus({ preventScroll: true });
  open();
  const back = () => { if (!row.isConnected || !el.contains(row)) return; if (hand?.el === el) end(false); home(held); say(el, 'back', row); };
  if (!keep || at === from) return back();
  const detail = { value: valueOf(row), from, to: at, order: rowsOf(el).map(valueOf), item: row };
  const { id } = el, now = () => el.isConnected ? el : id && root.getElementById(id); // the app can draw all of the part again
  if (isControlled(el)) { // the app finds the order that it knows, and draws the new one in its answer, or by the end of its write
    home(held);
    send(el, detail);
    const look = () => setTimeout(() => {
      const here = now(), place = here ? rowsOf(here).findIndex(one => valueOf(one) === detail.value) : -1;
      if (place < 0) return;
      last ??= { el: here, id, value: detail.value, at };
      refocus(here, root);
      say(here, place === at ? 'put' : 'back', rowsOf(here)[place], from, place);
    });
    return void Promise.resolve(detail.until).then(look, look);
  }
  const go = send(el, detail), here = now();
  if (!go) return back();
  if (here) say(here, 'put', row, from, at); // the app can have drawn all of it again in its answer
  if (detail.until) Promise.resolve(detail.until).then(kept => { if (kept === false) back(); }, back);
}
/** The app drew the row again, or took it: the handle of the same one has the focus, or the one in its place. */
function refocus(el, root) {
  if (!last || last.el !== el && !(last.id && last.id === el.id) || root.activeElement && root.activeElement !== document.body) return;
  const rows = rowsOf(el), row = rows.find(one => valueOf(one) === last.value) ?? rows[Math.min(last.at, rows.length - 1)];
  if (row) named(row, 'handle')?.focus({ preventScroll: true });
}

// ---- the drag
const boxOf = el => { for (let up = el; up; up = up.parentElement ?? up.getRootNode().host) if (/auto|scroll/.test(getComputedStyle(up).overflowY) && up.scrollHeight > up.clientHeight && up !== document.body && up !== document.documentElement) return up; return document.scrollingElement; };
/** The row is under the finger, and has the place whose half it has passed. */
function follow() {
  const { el, row } = hand, high = row.offsetHeight, topOf = one => one.getBoundingClientRect().top, slot = () => topOf(row) - (parseFloat(row.style.getPropertyValue('--by')) || 0), half = one => topOf(one) + one.offsetHeight / 2;
  let moved = false, top = 0;
  for (let rows = rowsOf(el); ; rows = rowsOf(el)) {
    const at = rows.indexOf(row), first = at ? topOf(rows[0]) : slot(), under = at < rows.length - 1 ? rows.at(-1).getBoundingClientRect().bottom : slot() + high;
    top = Math.max(first, Math.min(drag.y - drag.grab, under - high));
    const to = rows[at + 1] && top + high > half(rows[at + 1]) ? at + 1 : at && top < half(rows[at - 1]) ? at - 1 : at;
    if (to === at || !step(to)) break;
    moved = true;
  }
  row.style.setProperty('--by', `${Math.round(top - slot())}px`);
  tell(moved);
}
/** Near an edge of what scrolls the list goes on, as long as there is more of it. */
function run() {
  if (!drag?.on || !hand) return;
  const { box, y } = drag, whole = box === document.scrollingElement, b = whole ? { top: 0, bottom: innerHeight } : box.getBoundingClientRect(), list = hand.row.parentElement.getBoundingClientRect(), top = Math.max(0, b.top), bottom = Math.min(innerHeight, b.bottom);
  const by = y < top + EDGE && list.top < top ? -1 : y > bottom - EDGE && list.bottom > bottom ? 1 : 0;
  if (by) box.scrollTop += by * PACE;
  if (box.scrollTop !== drag.top) { drag.top = box.scrollTop; follow(); } // a wheel scrolls too
  drag.frame = requestAnimationFrame(run);
}
function lift(e, keep) {
  const mine = drag?.id === e.pointerId, on = mine && drag.on;
  if (on || over === e.pointerId) { skip = true; setTimeout(() => { skip = false; }); }
  if (on) end(keep); else if (mine) drag = null;
  over = null;
}

define(PART, {
  strokes(el) {
    noThrow(el, HANDLE);
    // with data-controlled there is no sync(), and Safari says no focusout when the row with the focus is taken out
    if (isControlled(el) && hand?.el === el && !hand.row.isConnected) { open(); refocus(el, el.getRootNode()); }
  },
  sync(el, root) {
    const line = named(el, 'told');
    if (line) give(line, 'role', 'status');
    // the app drew the row in the hand again: the new one is in nobody's hand
    if (hand && !hand.row.isConnected) open();
    for (const handle of all(el, HANDLE)) set(handle, 'aria-pressed', handle.closest('[data-held]') !== null);
    refocus(el, root);
  },
  gone(el) { if (hand?.el === el) open(); },
  on: {
    click(e, root) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('[data-el="handle"], [data-el="up"], [data-el="down"]');
      if (!button || skip || isOff(button)) return;
      const row = rowOf(button), held = hand?.row === row;
      if (button.dataset.el !== 'handle') { if (held) { tell(step(rowsOf(el).indexOf(row) + (button.dataset.el === 'up' ? -1 : 1))); seeIt(row); } }
      else if (held) end(true);
      else { take(el, row, root); say(el, 'taken', row); }
    },
    keydown(e, root) {
      const el = partOf(e, PART), row = el && rowOf(e.target), { key } = e;
      if (!row || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return;
      const handle = e.target.closest(HANDLE), held = hand?.row === row, way = { ArrowUp: -1, ArrowDown: 1 }[key];
      if (key === 'Enter' && e.repeat && handle) return e.preventDefault(); // a key that is held takes it one time
      if (!held && !(handle && !isOff(handle) && e.altKey && way)) return;
      if (e.altKey && held && !way) return;
      const at = rowsOf(el).indexOf(row), to = way ? at + way : { Home: 0, End: Infinity }[key];
      if (key === 'Escape') end(false);
      else if (to === undefined) return;
      else if (drag?.on) { /* the finger has it */ }
      else if (held) { tell(step(to)); seeIt(row); }
      // one step at once, with nothing in the hand after it
      else if (rowsOf(el)[to]) { take(el, row, root); step(to); end(true); seeIt(row); }
      e.preventDefault();
    },
    pointerdown(e) {
      const el = partOf(e, PART), handle = el && e.target.closest(HANDLE);
      if (!handle || e.button || !e.isPrimary || isOff(handle) || drag?.on) return;
      drag = { id: e.pointerId, handle, y: e.clientY, from: e.clientY, grab: e.clientY - rowOf(handle).getBoundingClientRect().top, on: false, frame: 0, box: null, top: 0 };
    },
    pointermove(e, root) {
      if (drag?.id !== e.pointerId) return;
      const { handle } = drag, row = rowOf(handle), el = handle.closest(`[data-part="${PART}"]`);
      drag.y = e.clientY;
      if (!drag.on) {
        if (!e.buttons) { drag = null; return; } // it was let go where nobody here could hear it
        if (Math.abs(drag.y - drag.from) <= STILL) return;
        if (!el || !row) { drag = null; return; }
        const now = drag;
        if (hand?.row !== row) { drag = null; take(el, row, root); drag = now; say(el, 'taken', row); }
        Object.assign(drag, { on: true, box: boxOf(row) }); drag.top = drag.box.scrollTop;
        try { handle.setPointerCapture(e.pointerId); } catch { /* the finger is gone already */ }
        drag.frame = requestAnimationFrame(run);
      }
      follow();
    },
    pointerup: e => lift(e, true),
    pointercancel: e => lift(e, false), // the browser took the finger away: as if nobody had moved it
    focusin(e) { const el = partOf(e, PART), handle = el && e.target.closest(HANDLE), row = handle && rowOf(handle); last = row ? { el, id: el.id, value: valueOf(row), at: rowsOf(el).indexOf(row) } : null; },
    // a person goes on: it is put down where it is, as one sees it. When the app took the row, sync() is there before this task; another window takes no focus from the page
    focusout(e, root) {
      if (!partOf(e, PART) || hand?.row.contains(e.relatedTarget)) return;
      setTimeout(() => {
        if (hand && hand.root === root && !hand.row.isConnected) { const { el } = hand; open(); refocus(el, root); } // drawn again where the library does not draw
        const at = root.activeElement;
        if (hand && !drag?.on && hand.root === root && !hand.row.contains(at)) end(true);
        if (!at || at === document.body) last = null;
      });
    },
  },
});
