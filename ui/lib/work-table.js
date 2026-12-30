// Work table: a frame round the part `table`, for many rows that a person works with. On its way, there, nothing here, failed; two columns that stay; long words cut and whole; one menu for all rows.
// The table is that of table.js: its names, its order, its layout. The words of the wait are those of waiting.js, and the menu that of menu.js. The library makes no node: 500 rows have 500 buttons and one menu.
// Read on 2026-12-27: https://www.w3.org/WAI/ARIA/apg/patterns/table/ and grid/. It is a table and no grid: the rule and why: parts/work-table.json.
import { all, define, give, holdTop, idOf, isControlled, isOff, isSeen, partOf, send, set } from './core.js';
import { hang, hide, isOpen, show as hold } from './hang.js';
import { openMenu } from './menu.js';
import { hideIt, isOf } from './said.js';
import './table.js';
import './waiting.js';

const PART = 'work-table', ACT = 'tbody [data-act] button', PAGE = 10, MOST = .6; // PAGE: rows for one PageDown. MOST: the part of the box that columns which stay may take
/** What is of the table and not of a row: a row that is open (open-rows) can hold a wait, a menu or a button of its own. */
export const beside = (el, selector) => all(el, selector).find(one => !one.closest('tbody')) ?? null, named = (el, name) => beside(el, `[data-el="${name}"]`);
const menuOf = el => beside(el, '[data-part="menu"]');
const valueOf = one => one.getAttribute('value') ?? one.dataset.value ?? one.textContent.trim();
const put = (one, name, on) => { if (one.hasAttribute(name) !== on) one.toggleAttribute(name, on); };
const rowsOf = el => [...named(el, 'grid')?.tBodies ?? []].flatMap(body => [...body.rows]).filter(row => !row.hidden);
const actsOf = el => rowsOf(el).map(row => row.querySelector(ACT)).filter(act => act && !act.disabled);
/** Of each part: the button of a row that the Tab key stops at, its place in the rows, the one that the menu hangs on, and the one that a press has closed the menu of. */
const worlds = new WeakMap(), worldOf = el => { if (!worlds.has(el)) worlds.set(el, { stop: null, at: 0, of: null, shut: null }); return worlds.get(el); };
/** The part whose rows have the focus, on a button or in their menu. There is one focus, so there is one. */
let holder = null;
/** Nothing in this root has the focus, and nothing outside of it. */
export const nowhere = root => { const at = root.activeElement, out = document.activeElement; return (!at || at === document.body) && (root.nodeType === 9 || !out || out === document.body); };

/** The focus goes back to what an app drew again. In a huge table that row can be out of view, and the rows stay where they are. */
export function giveBack(el, control) {
  const box = el.closest('[data-part="huge-table"]') && beside(el, '[data-part="table"]'), { scrollTop: top, scrollLeft: left } = box ?? {};
  control.focus({ preventScroll: !!box });
  if (box) { box.scrollTop = top; box.scrollLeft = left; }
}

/** One stop of the Tab key for all rows. Its row is gone: the row with the same value, for the app drew it again, or the one that has its place now. */
function rove(el) {
  const w = worldOf(el), acts = actsOf(el), menu = menuOf(el), old = w.stop, same = old && !acts.includes(old) && acts.find(act => valueOf(act) === valueOf(old));
  w.stop = (acts.includes(old) ? old : same || acts[Math.min(w.at, acts.length - 1)]) ?? null;
  w.at = Math.max(0, acts.indexOf(w.stop));
  for (const act of acts) { set(act, 'tabindex', act === w.stop ? 0 : -1); if (menu) give(act, 'aria-haspopup', 'menu'); }
  return acts;
}
/** From now on the Tab key comes in at this row: huge-table says it, when the row of before is out of view. */
export function comeIn(el, row) { const act = row.querySelector(ACT); if (act && !act.disabled) { worldOf(el).stop = act; rove(el); } }
/** The menu is of this button now. */
function own(el, menu, act, root) { worldOf(el).of = act; set(menu, 'aria-labelledby', idOf(act, root)); }
/** The button of an open menu went: the menu goes to the one with the same value, or closes. */
function follow(el, acts, root) {
  const menu = menuOf(el), { of } = worldOf(el);
  if (!menu || !of || acts.includes(of) || !isOpen(menu)) return;
  const now = acts.find(act => valueOf(act) === valueOf(of));
  if (!now) return hide(menu);
  own(el, menu, now, root); set(now, 'aria-expanded', true);
  hold(menu, now); hang(menu, now);
}
/** What shows for the state of now, and the focus of what went. */
function show(el, root) {
  const box = named(el, 'table'), none = named(el, 'none'), again = named(el, 'again'), wait = beside(el, '[data-part="waiting"]'), whole = named(el, 'whole'), is = isOf(el), bare = !rowsOf(el).length, empty = bare && !['work', 'failed'].includes(is), at = root.activeElement, mine = holder === el, held = at && el.contains(at);
  put(el, 'data-bare', bare);
  // the table with its heads goes too: nobody goes through the names of 20 columns to hear that there is nothing in them
  hideIt(box, empty); hideIt(none, !empty); hideIt(again, is !== 'failed'); hideIt(whole, bare);
  if (whole) { give(whole, 'aria-pressed', false); put(el, 'data-whole', whole.getAttribute('aria-pressed') === 'true'); }
  // with no button to show them whole, long words are never cut: nobody could read them. The huge table has rows of one height
  else if (!el.closest('[data-part="huge-table"]') && el.querySelector('td[data-long]')) put(el, 'data-whole', true);
  if (wait) { give(wait, 'data-region', idOf(named(el, 'grid'), root)); if (is) set(wait, 'data-is', is); else wait.removeAttribute('data-is'); }
  const acts = rove(el), menu = menuOf(el), { stop } = worldOf(el);
  follow(el, acts, root);
  // the button that had the focus is gone, off or in another place, and nobody took the focus since
  const lost = mine && (nowhere(root) || held && at.matches(ACT) && !acts.includes(at) || held && !!menu?.contains(at) && !isOpen(menu)); // a look may fade the menu out: its item is seen for that time
  // a tick of a row is of pick-rows, and what is below a row of open-rows: they give the focus on
  if (!lost && !(held && !isSeen(at) && !at.closest('tbody [data-tick], tbody [data-more]'))) return;
  if (lost && stop) return giveBack(el, stop);
  if (empty && none) { give(none, 'tabindex', -1); none.focus({ preventScroll: true }); } else box?.focus({ preventScroll: true });
}

const seen = new WeakSet(), waits = new Set();
let sizes, frame = 0;
/** How wide the first column is, with the ticks before it when there are some, and how much stays: a second column stays only where the rest has room, and nothing that has the focus lies under what stays. */
function measure(el) {
  const box = named(el, 'table'), grid = named(el, 'grid'), heads = [...grid?.tHead?.rows[0]?.cells ?? []], tell = (name, px) => { const v = `${px}px`; if (el.style.getPropertyValue(name) !== v) el.style.setProperty(name, v); };
  if (!heads.length || !box.clientWidth) return;
  const outer = el.closest('dialog > *');
  if (outer) { outer.removeAttribute('data-flat'); if (!box.clientHeight) outer.setAttribute('data-flat', ''); }
  const wide = one => one?.getBoundingClientRect().width ?? 0, tick = heads[0].hasAttribute('data-tick') ? wide(heads.shift()) : 0, first = tick + wide(heads[0]), second = el.dataset.fixed === '2' ? wide(heads[1]) : 0, end = wide(heads.find(th => th.hasAttribute('data-act'))), high = grid.tHead.offsetHeight, two = second > 0 && first + second + end <= box.clientWidth * MOST;
  put(el, 'data-two', two);
  tell('--held-tick', tick); tell('--held-first', first); tell('--held-start', first + (two ? second : 0)); tell('--held-end', end); tell('--held-top', high); tell('--held-wide', box.clientWidth);
}
function watch(el) {
  // in the next frame: a new size inside this answer would be a second one, and the browser says so as an error
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) { if (target.isConnected) waits.add(partOf({ target }, PART)); else { sizes.unobserve(target); seen.delete(target); } }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) measure(one); waits.clear(); });
  });
  const heads = named(el, 'grid')?.tHead?.rows[0]?.cells ?? [];
  const box = named(el, 'table');
  if (SAFARI && box && !places.has(box)) { const note = () => { places.set(box, box.scrollLeft); }; note(); box.addEventListener('scroll', note, { passive: true }); box.addEventListener('keydown', note, true); }
  for (const one of [box, heads[0], heads[1], heads[2], heads[heads.length - 1]]) if (one && !seen.has(one)) { seen.add(one); sizes.observe(one); }
}

/** Safari alone scrolls to the side for what stays there. For it: how far a table is scrolled, as it was before something in it got the focus. A limit there: a place that an app sets in the same moment as the focus is taken for that scroll. */
const SAFARI = globalThis.navigator?.vendor?.startsWith('Apple'), places = new WeakMap();
define(PART, {
  // how much stays is measured with data-controlled too: that is no state
  strokes(el) { watch(el); },
  sync(el, root) { show(el, root); },
  on: {
    focusin(e) {
      const el = partOf(e, PART), act = e.target.closest?.(ACT);
      holder = el && (act || menuOf(el)?.contains(e.target)) ? el : null;
      if (!el) return;
      if (e.target.matches('thead :focus-visible')) holdTop(named(el, 'table'));
      // a browser leaves what is in view in part where it is, half under a column that stays. Only by key: under a mouse that presses nothing moves
      if (e.target.closest('table') && e.target.matches(':focus-visible')) {
        // a column that stays is in view, and Safari scrolls to the side for it all the same: before it says focusin, or in a moment, as it does for a head
        const at = e.target, box = named(el, 'table'), { position, insetInlineStart, insetInlineEnd } = getComputedStyle(e.target.closest('th, td') ?? e.target), stays = SAFARI && position === 'sticky' && (insetInlineStart !== 'auto' || insetInlineEnd !== 'auto'), was = places.get(box) ?? box.scrollLeft;
        e.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        if (stays) { const back = () => { if (at.matches(':focus') && box.scrollLeft !== was) box.scrollLeft = was; }; back(); setTimeout(() => setTimeout(back)); requestAnimationFrame(() => setTimeout(back)); }
      }
      // from the tick of a row Tab goes to the button of the same row
      const w = worldOf(el), next = act ?? e.target.closest('[data-tick]')?.parentElement.querySelector(ACT);
      if (next && !next.disabled && next !== w.stop && !isControlled(el)) { if (w.stop) set(w.stop, 'tabindex', -1); set(next, 'tabindex', 0); w.stop = next; w.at = actsOf(el).indexOf(next); }
    },
    // the focus goes nowhere: a person let go, or the app took the row. The rows are looked at in this task, so in the next one it was a person, and a row that goes later does not call the focus back
    focusout(e, root) { if (!e.relatedTarget && partOf(e, PART) === holder) setTimeout(() => { if (nowhere(root)) holder = null; }); },
    pointerdown(e) { const el = partOf(e, PART), menu = el && menuOf(el), act = e.target.closest?.(ACT); if (el) worldOf(el).shut = act && menu && isOpen(menu) && worldOf(el).of === act ? act : null; },
    click(e, root) {
      const el = partOf(e, PART), act = e.target.closest?.(ACT), whole = !e.target.closest?.('tbody') && e.target.closest?.('[data-el="whole"]');
      if (!el || e.defaultPrevented) return;
      if (whole && !isOff(whole)) { const on = whole.getAttribute('aria-pressed') !== 'true'; if (send(el, { whole: on })) set(whole, 'aria-pressed', on); }
      const menu = act && menuOf(el), w = worldOf(el), closed = w.shut === act && e.detail > 0;
      w.shut = null;
      // the press of a mouse or a finger on the button of an open menu has closed it already
      if (!menu || isOff(act) || closed) return;
      // a press with no pointer, as of a screen reader: nothing has closed it
      if (isOpen(menu)) { const same = w.of === act; hide(menu); if (same) return; }
      own(el, menu, act, root);
      openMenu(menu, act);
    },
    // up and down the rows. The menu opens with Enter or Space, as each button does
    keydown(e) {
      const el = partOf(e, PART), act = e.target.closest?.(ACT);
      if (!el || !act || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const acts = actsOf(el), at = acts.indexOf(act), to = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + PAGE, PageUp: at - PAGE, Home: 0, End: acts.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      acts[Math.max(0, Math.min(to, acts.length - 1))]?.focus();
    },
    beforetoggle(e) { const el = partOf(e, PART), w = el && worldOf(el); if (w?.of && e.target === menuOf(el) && !(e.newState === 'open' && e.defaultPrevented)) set(w.of, 'aria-expanded', e.newState === 'open'); },
    // the menu does not know its row: the app hears it from the table
    partchange(e) {
      const el = partOf(e, PART), menu = el && menuOf(el), { item, value, on } = e.detail ?? {}, act = menu && worldOf(el).of;
      if (act && item && e.target !== el && menu.contains(e.target)) send(el, { row: valueOf(act), value, on, act, item });
    },
  },
});
