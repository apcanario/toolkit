// Work table: a frame round the part `table`, for many rows that a person works with. On its way, there, nothing here, failed; two columns that stay; long words cut and whole; one menu for all rows.
// The table is that of table.js: its names, its order, its layout. The words of the wait are those of waiting.js, and the menu that of menu.js. The library makes no node: 500 rows have 500 buttons and one menu.
// Read on 2026-12-27: https://www.w3.org/WAI/ARIA/apg/patterns/table/ and grid/. It is a table and no grid: the rule and why: parts/work-table.json.
import { all, define, give, idOf, isControlled, isOff, isSeen, named, partOf, send, set } from './core.js';
import { isOpen } from './hang.js';
import { openMenu } from './menu.js';
import { hideIt, isOf } from './said.js';
import './table.js';
import './waiting.js';

const PART = 'work-table', ACT = 'tbody [data-act] button', PAGE = 10, MOST = .6; // PAGE: rows for one PageDown. MOST: the part of the box that columns which stay may take
const menuOf = el => el.querySelector('[data-part="menu"]');
const valueOf = one => one.getAttribute('value') ?? one.dataset.value ?? one.textContent.trim();
const put = (one, name, on) => { if (one.hasAttribute(name) !== on) one.toggleAttribute(name, on); };
const rowsOf = el => [...named(el, 'grid')?.tBodies ?? []].flatMap(body => [...body.rows]).filter(row => !row.hidden);
const actsOf = el => rowsOf(el).map(row => row.querySelector(ACT)).filter(act => act && !act.disabled);
/** Of each part: the button of a row that the Tab key stops at, its place in the rows, whether it has the focus, and the one that the menu hangs on. */
const worlds = new WeakMap(), worldOf = el => { if (!worlds.has(el)) worlds.set(el, { stop: null, at: 0, held: false, of: null, shut: null }); return worlds.get(el); };

/** One stop of the Tab key for all rows. Its row is gone: the row with the same value, for the app drew it again, or the one that has its place now. */
function rove(el, to) {
  const w = worldOf(el), acts = actsOf(el), menu = menuOf(el), old = w.stop, same = old && !acts.includes(old) && acts.find(act => valueOf(act) === valueOf(old));
  w.stop = to ?? (acts.includes(old) ? old : same || acts[Math.min(w.at, acts.length - 1)]) ?? null;
  w.at = Math.max(0, acts.indexOf(w.stop));
  for (const act of acts) { set(act, 'tabindex', act === w.stop ? 0 : -1); if (menu) give(act, 'aria-haspopup', 'menu'); }
}
/** What shows for the state of now, and the focus of what went. */
function show(el, root) {
  const box = named(el, 'table'), none = named(el, 'none'), again = named(el, 'again'), wait = el.querySelector('[data-part="waiting"]'), whole = named(el, 'whole'), is = isOf(el), bare = !rowsOf(el).length, empty = bare && !['work', 'failed'].includes(is), w = worldOf(el), at = root.activeElement, held = at && el.contains(at);
  const lost = w.held && !w.stop?.isConnected && (!at || at === document.body);
  put(el, 'data-bare', bare);
  // the table with its heads goes too: nobody goes through the names of 20 columns to hear that there is nothing in them
  hideIt(box, empty); hideIt(none, !empty); hideIt(again, is !== 'failed'); hideIt(whole, bare);
  if (whole) { give(whole, 'aria-pressed', false); put(el, 'data-whole', whole.getAttribute('aria-pressed') === 'true'); }
  if (wait) { give(wait, 'data-region', idOf(named(el, 'grid'), root)); if (is) set(wait, 'data-is', is); else wait.removeAttribute('data-is'); }
  rove(el);
  if (!lost && !(held && !isSeen(at))) return;
  w.held = false;
  if (lost && w.stop) return w.stop.focus();
  if (empty && none) { give(none, 'tabindex', -1); none.focus({ preventScroll: true }); } else box?.focus({ preventScroll: true });
}

const seen = new WeakSet(), waits = new Set();
let sizes, frame = 0;
/** How wide the first column is, and how much stays: a second column stays only where the rest has room, and nothing that has the focus lies under what stays. */
function measure(el) {
  const box = named(el, 'table'), grid = named(el, 'grid'), heads = grid?.tHead?.rows[0]?.cells, own = (name, px) => { const v = `${px}px`; if (el.style.getPropertyValue(name) !== v) el.style.setProperty(name, v); };
  if (!heads?.length || !box.clientWidth) return;
  const wide = one => one?.getBoundingClientRect().width ?? 0, first = wide(heads[0]), second = el.dataset.fixed === '2' ? wide(heads[1]) : 0, end = wide([...heads].find(th => th.hasAttribute('data-act'))), high = grid.tHead.offsetHeight, two = second > 0 && first + second + end <= box.clientWidth * MOST;
  put(el, 'data-two', two);
  own('--held-first', first); own('--held-start', first + (two ? second : 0)); own('--held-end', end); own('--held-top', high);
}
function watch(el) {
  // in the next frame: a new size inside this answer would be a second one, and the browser says so as an error
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) { if (target.isConnected) waits.add(partOf({ target }, PART)); else { sizes.unobserve(target); seen.delete(target); } }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) measure(one); waits.clear(); });
  });
  const heads = named(el, 'grid')?.tHead?.rows[0]?.cells ?? [];
  for (const one of [named(el, 'table'), heads[0], heads[1], heads[heads.length - 1]]) if (one && !seen.has(one)) { seen.add(one); sizes.observe(one); }
}

define(PART, {
  // how much stays is measured with data-controlled too: that is no state
  strokes(el) { watch(el); },
  sync(el, root) { show(el, root); },
  on: {
    focusin(e) {
      const el = partOf(e, PART), act = e.target.closest?.(ACT);
      if (!el) return;
      const w = worldOf(el);
      w.held = !!act;
      // a browser leaves what is in view in part where it is, half under a column that stays. Only by key: under a mouse that presses nothing moves
      if (e.target.closest('table') && e.target.matches(':focus-visible')) e.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (act && act !== w.stop && !isControlled(el)) { if (w.stop) set(w.stop, 'tabindex', -1); set(act, 'tabindex', 0); w.stop = act; w.at = actsOf(el).indexOf(act); }
    },
    // the focus goes away: a row that the app takes out later does not call it back. One that goes with its row is still held
    focusout(e) { const el = partOf(e, PART), act = e.target.closest?.(ACT); if (el && act) queueMicrotask(() => { const at = act.getRootNode().activeElement; if (act.isConnected && !(el.contains(at) && at.matches(ACT))) worldOf(el).held = false; }); },
    pointerdown(e) { const el = partOf(e, PART), menu = el && menuOf(el), act = e.target.closest?.(ACT); if (el) worldOf(el).shut = act && menu && isOpen(menu) && worldOf(el).of === act ? act : null; },
    click(e, root) {
      const el = partOf(e, PART), act = e.target.closest?.(ACT), whole = e.target.closest?.('[data-el="whole"]');
      if (!el || e.defaultPrevented) return;
      if (whole && !isOff(whole)) { const on = whole.getAttribute('aria-pressed') !== 'true'; if (send(el, { whole: on })) set(whole, 'aria-pressed', on); }
      const menu = act && menuOf(el), w = worldOf(el);
      if (!menu || isOff(act)) return;
      // the press on the button of an open menu has closed it already
      if (w.shut === act) { w.shut = null; return; }
      w.of = act;
      set(menu, 'aria-labelledby', idOf(act, root));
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
