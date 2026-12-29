// Table in levels: rows that hold other rows, with the same columns for all of them. A person opens a row to see what is in it, and reads across.
// The rows stand one after the other in one native table, and aria-level says how deep each is. Open or closed is aria-expanded on the row alone; the library hides what is in a closed one. With no script all rows are there.
// The keys and the roles are those of https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/, read on 2026-12-28, with the focus on the rows first. The rule: parts/table-in-levels.json.
import { all, define, give, idOf, isControlled, isSeen, named, partOf, redrawn, send, set, sync } from './core.js';
import { hideIt } from './said.js';

const PART = 'table-in-levels', MINE = `[data-part="${PART}"]`, ROW = '[data-el="row"]', CONTROL = 'a[href], button', FIELD = 'input, select, textarea, label, summary', PAGE = 10; // PAGE: rows for one PageDown, as in work-table
const rowsOf = el => all(el, `tbody ${ROW}`);
const levelOf = row => Math.max(1, Number.parseInt(row.getAttribute('aria-level'), 10) || 1);
const isOpen = row => row.getAttribute('aria-expanded') === 'true';
const isBranch = row => row.hasAttribute('aria-expanded');
const isBusy = row => row.getAttribute('aria-busy') === 'true';
const valueOf = row => row.dataset.value ?? row.cells[0]?.textContent.trim() ?? '';
const inView = el => rowsOf(el).filter(row => !row.hidden);
/** What takes the focus in a cell: its one button or link, or the cell. */
const inCell = cell => { const own = all(cell, CONTROL).filter(isSeen); return own.length === 1 ? own[0] : cell; };
/** The row that holds this one: the last one before it that is less deep. */
function above(row) { const level = levelOf(row), rows = rowsOf(row.closest(MINE)); return rows.slice(0, rows.indexOf(row)).findLast(up => levelOf(up) < level) ?? null; }
/** The row itself, or the closed one that hides it. */
const shown = row => { let at = row; for (let up = above(row); up; up = above(up)) if (!isOpen(up)) at = up; return at; };
/** Of each part: the row that the Tab key comes in at, and its place in the rows. */
const worlds = new WeakMap(), worldOf = el => { if (!worlds.has(el)) worlds.set(el, { row: null, at: 0 }); return worlds.get(el); };

/** One stop of the Tab key for all rows; the buttons in that row come after it, as in the pattern. at: a cell or its button that has the focus. */
function stopAt(el, row, at = row) {
  const rows = rowsOf(el), w = worldOf(el);
  w.row = row ?? null; w.at = Math.max(0, inView(el).indexOf(row));
  for (const one of rows) {
    set(one, 'tabindex', one === row && (at === row || at?.matches(CONTROL)) ? 0 : -1);
    for (const cell of one.cells) if (cell.hasAttribute('tabindex') || cell === at) { if (cell === at) set(cell, 'tabindex', 0); else cell.removeAttribute('tabindex'); }
    for (const control of all(one, CONTROL)) set(control, 'tabindex', one === row ? 0 : -1);
  }
}

function draw(el, root) {
  const grid = named(el, 'grid'), rows = rowsOf(el), way = [], sets = new Map();
  if (!grid) return;
  give(grid, 'role', 'treegrid');
  if (grid.caption && !grid.hasAttribute('aria-label')) give(grid, 'aria-labelledby', idOf(grid.caption, root));
  // a row that closes round the focus takes it, before what had it is hidden: the browser gives the focus of a hidden row to nobody, and the next focus() is lost with it
  const had = root.activeElement, from = had && el.contains(had) ? had.closest(ROW) : null, to = from && shown(from);
  if (to && to !== from) { hideIt(to, false); give(to, 'tabindex', -1); to.focus({ preventScroll: true }); }
  rows.forEach((row, i) => {
    const level = levelOf(row);
    give(row, 'aria-level', level);
    while (way.length && levelOf(way.at(-1)) >= level) way.pop();
    const up = way.at(-1) ?? null;
    if (rows[i + 1] && levelOf(rows[i + 1]) > level) give(row, 'aria-expanded', false);
    hideIt(row, !!up && (up.hidden || !isOpen(up)));
    if (!sets.has(up)) sets.set(up, []);
    sets.get(up).push(row);
    way.push(row);
    hideIt(named(row, 'waits'), !isBusy(row)); hideIt(named(row, 'fault'), !row.hasAttribute('data-failed'));
  });
  for (const list of sets.values()) list.forEach((row, i) => { set(row, 'aria-posinset', i + 1); set(row, 'aria-setsize', list.length); });
  const w = worldOf(el), at = root.activeElement, held = at && el.contains(at) ? at.closest(ROW) : null;
  if (held) return stopAt(el, held, at);
  // the row of the Tab key went: the same one, drawn again, or the one in its place
  const view = inView(el), old = w.row;
  stopAt(el, view.includes(old) ? old : old && el.contains(old) ? shown(old) : old && view.find(row => valueOf(row) === valueOf(old)) || view[Math.min(w.at, view.length - 1)]);
}

let states;
const heard = new WeakSet();
/** An app opens a row in code with aria-expanded alone, or gives rows another level. */
function watch(el) {
  states ??= new MutationObserver(records => { for (const one of new Set(records.map(r => r.target.closest(MINE)))) if (one?.isConnected && !isControlled(one)) draw(one, one.getRootNode()); });
  if (!heard.has(el)) { heard.add(el); states.observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-expanded', 'aria-level', 'data-failed'] }); }
}
/** Said aloud, in a line that nobody sees: the words are those of the app. */
const tell = (el, words) => { const said = named(el, 'said'); if (said && words) said.textContent = words.trim(); };

function turn(el, row, open, root) {
  if (!isBranch(row) || isOpen(row) === open) return;
  const value = valueOf(row), { id } = el, focused = row === root.activeElement, detail = { value, open, item: row, ...isBusy(row) && { late: true } }, yes = send(el, detail);
  if (redrawn(el, row, id, root, focused, now => rowsOf(now).find(one => valueOf(one) === value))) { if (yes && open && detail.until) wait(el, value, detail.until, root); return; }
  if (!yes) return;
  set(row, 'aria-expanded', open);
  if (open) row.removeAttribute('data-failed');
  if (open && detail.until) wait(el, value, detail.until, root);
  sync(el);
}
/** The rows of a branch are on their way: until the promise of the app ends. One that fails, or gives false, closes the branch, so the next opening asks again. */
function wait(el, value, until, root) {
  const { id } = el, now = () => el.isConnected ? el : id && root.getElementById(id), rowNow = () => { const part = now(); return part && rowsOf(part).find(row => valueOf(row) === value); }, row = rowNow();
  if (!row || isBusy(row)) return;
  set(row, 'aria-busy', true);
  tell(now(), named(row, 'waits')?.textContent);
  const end = good => {
    const part = now(), one = rowNow();
    if (!one) return;
    one.removeAttribute('aria-busy');
    if (!good) { set(one, 'aria-expanded', false); set(one, 'data-failed', ''); }
    // closed meanwhile: nothing came into view
    if (!good || isOpen(one)) tell(part, good ? named(part, 'said')?.dataset.done : named(one, 'fault')?.textContent);
    sync(part);
  };
  Promise.resolve(until).then(v => end(v !== false), () => end(false));
}

/** The head and the first column stay, so what has the focus can lie under them: the box goes a little further. */
function reveal(el, at) {
  const box = named(el, 'box'), cell = at.closest('td, th'), row = at.closest(ROW);
  if (!box || !row) return;
  // Safari goes to what has the focus only after this event, and would undo what is done here: so it is in view before
  at.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const b = box.getBoundingClientRect(), r = row.getBoundingClientRect(), head = named(el, 'grid').tHead?.getBoundingClientRect().height ?? 0, over = r.top - (b.top + box.clientTop + head);
  if (over < 0) box.scrollTop += over;
  if (!cell || cell === row.cells[0]) return;
  const c = cell.getBoundingClientRect(), first = row.cells[0].getBoundingClientRect(), rtl = getComputedStyle(el).direction === 'rtl', under = rtl ? c.right - first.left : first.right - c.left;
  if (under > 0) box.scrollLeft += rtl ? under : -under;
}

define(PART, {
  sync(el, root) { draw(el, root); watch(el); },
  on: {
    click(e, root) {
      const el = partOf(e, PART), cell = el && !e.defaultPrevented && e.target.closest(`${ROW} > :first-child`);
      if (cell && !e.target.closest(`${CONTROL}, ${FIELD}`)) turn(el, cell.parentElement, !isOpen(cell.parentElement), root);
    },
    keydown(e, root) {
      const el = partOf(e, PART), row = el && e.target.closest(`tbody ${ROW}`), { key } = e;
      if (!row || e.defaultPrevented || e.metaKey || e.altKey || e.shiftKey || e.isComposing || e.ctrlKey && !['Home', 'End'].includes(key)) return;
      const on = e.target === row, cell = on ? null : e.target.closest('td, th'), control = !on && e.target !== cell;
      // a field that an app puts in a cell has its own keys
      if (control && !e.target.matches(CONTROL)) return;
      const view = inView(el), at = view.indexOf(row), cells = [...row.cells], n = cells.indexOf(cell), [ahead, back] = getComputedStyle(el).direction === 'rtl' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
      // a cell can take the focus from the moment when a key goes there
      const into = to => { const goal = inCell(to); if (!isControlled(el)) give(goal, 'tabindex', -1); goal.focus(); };
      const go = to => { if (to && on) to.focus(); else if (to) into(to.cells[Math.min(n, to.cells.length - 1)]); }, across = to => { if (cells[to]) into(cells[to]); };
      const down = by => go(view[Math.max(0, Math.min(at + by, view.length - 1))]);
      if (key === 'Enter' || key === ' ') { if (control || !isBranch(row) || !on && n > 0) return; if (!e.repeat) turn(el, row, !isOpen(row), root); }
      else if (key === ahead) { if (on && isBranch(row) && !isOpen(row)) turn(el, row, true, root); else across(n + 1); }
      else if (key === back) { if (on) { if (isBranch(row) && isOpen(row)) turn(el, row, false, root); else above(row)?.focus(); } else if (n === 0) row.focus(); else across(n - 1); }
      else if (key === 'ArrowDown') down(1);
      else if (key === 'ArrowUp') down(-1);
      else if (key === 'PageDown') down(PAGE);
      else if (key === 'PageUp') down(-PAGE);
      else if (key === 'Home') { if (on || e.ctrlKey) go(view[0]); else across(0); }
      else if (key === 'End') { if (on || e.ctrlKey) go(view.at(-1)); else across(cells.length - 1); }
      else return;
      e.preventDefault();
    },
    focusin(e) {
      const el = partOf(e, PART), row = el && e.target.closest(`tbody ${ROW}`);
      if (!row) return;
      if (!isControlled(el)) stopAt(el, row, e.target);
      // a press goes where the finger is, and nothing moves under it
      if (e.target.matches(':focus-visible')) reveal(el, e.target);
    },
    // the next time the Tab key comes in at the row, and not in the middle of it
    focusout(e) { const el = partOf(e, PART), row = el && e.target.closest(`tbody ${ROW}`); if (row && !isControlled(el) && !el.contains(e.relatedTarget)) stopAt(el, row); },
  },
});
