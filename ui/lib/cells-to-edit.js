// Cells to edit: a frame round `work-table`, in which a person types as in a sheet. The arrows go from cell to cell, a letter or Enter opens the field in its place, Enter saves and goes one down.
// There is one field for each column, and not one for each cell: it stands beside the table, and the library puts it into the cell that is open and takes it back. It makes no node.
// The app writes: the listener of partchange sets e.detail.until to the promise of its write. A person types on meanwhile, and what could not be saved stays in its cell and says so.
// The keys and the role are those of https://www.w3.org/WAI/ARIA/apg/patterns/grid/, read on 2026-12-28. The rule: parts/cells-to-edit.json.
import { all, define, give, idOf, isControlled, isSeen, partOf, send, set } from './core.js';
import { hang } from './hang.js';
import { say } from './said.js';
import { beside, nowhere } from './work-table.js';

const PART = 'cells-to-edit', MINE = `[data-part="${PART}"]`, PAGE = 10, SHORT = 400; // rows for one PageDown, as in work-table; ms: a write that is quicker is not told as one that is on its way
const WIDGET = 'button, a[href], input, select, textarea';
const gridOf = el => beside(el, '[data-el="grid"]');
const rowsOf = el => [...gridOf(el)?.tBodies ?? []].flatMap(body => [...body.rows]).filter(row => !row.hidden && !row.hasAttribute('data-more'));
const cellsOf = row => [...row.cells].filter(cell => !cell.hidden);
/** A cell with a tick, an arrow or the button of its row: that one takes the focus, and the cell of words takes it itself. */
const isTool = cell => cell.matches('[data-tick], [data-act]'), toolOf = cell => all(cell, WIDGET).find(one => !one.disabled && !one.hidden) ?? null;
const headsOf = el => [...gridOf(el)?.tHead?.rows[0]?.cells ?? []];
/** The column of a cell: its own word for it, or that of the head over it. With own-columns the rows can stand in another order for a moment, and then only the word is right. */
const columnOf = (el, cell) => cell.dataset.column ?? headsOf(el)[cell.cellIndex]?.dataset.column ?? '', headOf = (el, cell) => headsOf(el).find(th => th.dataset.column === columnOf(el, cell)) ?? null;
/** What stands beside the table and is of this part: a field in a row that is open has an error too. */
const mine = (el, name) => all(el, `[data-el="${name}"]`).find(one => one.parentElement.closest('[data-part]') === el) ?? null;
const rowOf = cell => cell.parentElement.dataset.row ?? '';
/** Of each part: its fields by column, also one whose cell the app took away; the cell that the Tab key stops at and its place; the open one; what is being written and what was not saved, each with the last good value. */
const worlds = new WeakMap(), worldOf = el => { if (!worlds.has(el)) worlds.set(el, { fields: new Map(), stop: null, row: '', column: '', y: 0, x: 0, open: null, busy: new Map(), failed: new Map(), done: false }); return worlds.get(el); };
/** The part whose cells have the focus: there is one focus, so there is one. */
let holder = null;
const keyOf = (row, column) => JSON.stringify([row, column]);
const find = (el, row, column) => { const tr = rowsOf(el).find(tr => tr.dataset.row === row), at = tr && cellsOf(tr).find(cell => columnOf(el, cell) === column); return at ?? null; };
/** The same, also when it is hidden: a filter that takes a row away does not end what is on its way in it. */
const seek = (el, row, column) => [...gridOf(el)?.tBodies ?? []].flatMap(body => [...body.rows]).filter(tr => tr.dataset.row === row).flatMap(tr => [...tr.cells]).find(cell => columnOf(el, cell) === column) ?? null;
const given = new WeakSet(); // the cells that are read only by the library, and not by the app
const fieldOf = (el, cell) => cell.getAttribute('aria-readonly') === 'true' ? null : worldOf(el).fields.get(columnOf(el, cell)) ?? null;
const inputOf = field => field.querySelector('input, select, textarea');
const valueOf = cell => cell.dataset.value ?? cell.textContent.trim();
/** The cell of words that holds this, in the rows of this part. */
const cellOf = (el, at) => { const cell = at.closest?.('tbody > tr > *'); return cell && gridOf(el)?.contains(cell) && cell.closest('table') === gridOf(el) && !cell.parentElement.hasAttribute('data-more') ? cell : null; };

/** The cell that the Tab key stops at. Its row is gone: the same row that was drawn again, or the one in its place. */
function rove(el) {
  const w = worldOf(el), rows = rowsOf(el), old = w.stop;
  let stop = old?.isConnected && isSeen(old) && rows.includes(old.parentElement) ? old : w.row && find(el, w.row, w.column);
  if (!stop) { const row = rows[Math.min(w.y, rows.length - 1)], cells = row ? cellsOf(row).filter(cell => !isTool(cell)) : []; stop = cells.find(cell => old && columnOf(el, cell) === w.column) ?? cells[0] ?? null; }
  if (old && old !== stop) set(old, 'tabindex', -1);
  if (stop) { set(stop, 'tabindex', 0); Object.assign(w, { row: rowOf(stop), column: columnOf(el, stop), y: rows.indexOf(stop.parentElement) }); }
  w.stop = stop;
  return stop;
}
function go(el, cell) {
  const tool = isTool(cell) ? toolOf(cell) : null, w = worldOf(el);
  if (tool) return tool.focus();
  if (isTool(cell)) return;
  if (w.stop && w.stop !== cell) set(w.stop, 'tabindex', -1);
  w.stop = cell; rove(el);
  cell.focus();
}
/** The cell that a key leads to, or null: there is none on that side. A cell with nothing to press in it is passed. */
function goal(el, cell, key, ctrl) {
  const rows = rowsOf(el), y = rows.indexOf(cell.parentElement), free = row => cellsOf(row).filter(one => !isTool(one) || toolOf(one)), cells = free(rows[y]), x = cells.indexOf(cell), on = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
  const down = by => { const row = rows[Math.max(0, Math.min(y + by, rows.length - 1))]; return row === rows[y] ? null : cellsOf(row).find(one => one.cellIndex === cell.cellIndex); };
  if (ctrl) return { Home: () => free(rows[0])[0], End: () => free(rows.at(-1)).at(-1) }[key]?.();
  return { ArrowRight: () => cells[x + on], ArrowLeft: () => cells[x - on], ArrowDown: () => down(1), ArrowUp: () => down(-1), PageDown: () => down(PAGE), PageUp: () => down(-PAGE), Home: () => cells[0], End: () => cells.at(-1) }[key]?.();
}
const MOVES = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'];

/** What is wrong hangs at its cell, over the page: the box of the table does not cut it. */
function complain(el) {
  const { input, cell } = worldOf(el).open, box = mine(el, 'error'), root = el.getRootNode(), words = input.validity.customError ? input.validationMessage : input.dataset.wrong ?? '';
  set(input, 'aria-invalid', true);
  if (!box || !words) return;
  if (box.textContent !== words) box.textContent = words;
  set(input, 'aria-describedby', idOf(box, root));
  if (!box.matches(':popover-open')) box.showPopover();
  hang(box, cell, () => box.hidePopover());
}
function calm(el, input) { const box = mine(el, 'error'); input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); if (box?.matches(':popover-open')) box.hidePopover(); }

/** empty: Delete opened it, and nothing is lost before it is saved. A letter that opened it goes into the field after this, over what stands there. */
function start(el, cell, { empty = false } = {}) {
  const w = worldOf(el), field = fieldOf(el, cell), input = field && inputOf(field), row = rowOf(cell), column = columnOf(el, cell);
  if (!input || cell.getAttribute('aria-busy') === 'true' || w.open && !save(el)) return false;
  if (!send(el, { open: true, row, column, cell })) return false;
  // the app can draw the rows again while it hears it
  const at = cell.isConnected ? cell : find(el, row, column), root = el.getRootNode();
  if (!at) return false;
  const value = valueOf(at), good = w.failed.get(keyOf(row, column));
  w.open = { cell: at, row, column, field, input, was: good ? good.was : value, value };
  input.setCustomValidity(''); input.readOnly = false;
  input.value = value;
  // what the field makes of the value counts, for a list may not have it: who only goes through a cell changes nothing
  w.open.value = input.value;
  if (empty) input.value = '';
  const names = [at.parentElement.querySelector(':scope > th'), headOf(el, at)].filter(one => one && one !== at);
  if (!input.hasAttribute('aria-label')) set(input, 'aria-labelledby', names.map(one => idOf(one, root)).join(' '));
  if (w.stop !== at) { if (w.stop) set(w.stop, 'tabindex', -1); w.stop = at; rove(el); }
  at.append(field);
  input.focus();
  input.select?.();
  return true;
}
/** The field goes back to its place. The focus is on the cell before that, so it is never on nothing. */
function shut(el, focus) {
  const w = worldOf(el), { cell, field, input } = w.open;
  w.open = null;
  calm(el, input);
  if (focus && cell.isConnected) { w.stop = cell; rove(el); cell.focus({ preventScroll: true }); }
  mine(el, 'fields')?.append(field);
}
const holds = el => { const w = worldOf(el), at = el.getRootNode().activeElement; return !!at && !!w.open?.cell.contains(at); };
function cancel(el) {
  const { row, column, cell } = worldOf(el).open;
  if (!send(el, { open: false, row, column, cell })) return;
  shut(el, true);
}
const textOf = (field, input) => input.localName === 'select' ? input.selectedOptions[0]?.textContent.trim() ?? '' : input.value && (field.dataset.text ?? '{value}').replace('{value}', () => input.value);
/** The one line under the table: is something on its way, or was something not saved? */
function outcome(el) {
  const w = worldOf(el), line = mine(el, 'outcome'), is = w.busy.size ? 'work' : w.failed.size ? 'failed' : w.done ? 'done' : '';
  if (!line) return;
  if (is) set(line, 'data-is', is); else line.removeAttribute('data-is');
  say(line, SHORT);
}
/** Is what was typed taken? False: it stays open. */
function save(el, focus = holds(el)) {
  const w = worldOf(el), { cell, row, column, field, input, was, value: old } = w.open, { value } = input, key = keyOf(row, column);
  // "5e" in a number field is no value, and it is wrong all the same
  if (value === old && !input.validity.badInput && !w.failed.has(key)) { shut(el, focus); return true; }
  if (!input.checkValidity()) { complain(el); return false; }
  const words = textOf(field, input), detail = { row, column, value, was, cell, words }, mark = w.open, go = send(el, detail);
  if (w.open !== mark) return true; // the listener closed it in code
  if (!go && !isControlled(el)) { if (!input.checkValidity()) complain(el); return false; }
  shut(el, focus);
  if (isControlled(el)) return true;
  // the app drew the rows again while it heard it: what it wrote is right
  const at = cell.isConnected ? cell : find(el, row, column);
  if (at && at === cell) { at.textContent = detail.words ?? words; if (at.hasAttribute('data-value') || at.textContent.trim() !== value) at.dataset.value = value; }
  w.failed.delete(key); at?.removeAttribute('aria-invalid');
  if (focus && at && at !== cell) settle(el, at);
  if (detail.until) wait(el, row, column, was, detail.until); else outcome(el);
  return true;
}
const settle = (el, cell) => { if (nowhere(el.getRootNode())) go(el, cell); };
function wait(el, row, column, was, until) {
  const w = worldOf(el), key = keyOf(row, column), turn = {};
  w.busy.set(key, turn); w.done = false;
  // the words of the cell have changed, so the part is looked at next, and that says the rest
  const done = kept => {
    if (w.busy.get(key) !== turn) return;
    w.busy.delete(key); w.done = kept;
    seek(el, row, column)?.removeAttribute('aria-busy');
    if (!kept) w.failed.set(key, { was });
    if (el.isConnected) draw(el, el.getRootNode());
  };
  Promise.resolve(until).then(kept => done(kept !== false), () => done(false));
}
/** The next cell that one can edit, in the order in which one reads. */
function nextField(el, cell, by) {
  const cells = rowsOf(el).flatMap(cellsOf);
  for (let i = cells.indexOf(cell) + by; i >= 0 && i < cells.length; i += by) if (fieldOf(el, cells[i]) && cells[i].getAttribute('aria-busy') !== 'true') return cells[i];
  return null;
}

function draw(el, root) {
  const w = worldOf(el), grid = gridOf(el);
  if (!grid) return;
  for (const field of all(mine(el, 'fields') ?? el, '[data-field]')) w.fields.set(field.dataset.field, field);
  give(grid, 'role', 'grid');
  const heads = [...grid.tHead?.rows[0]?.cells ?? []];
  for (const th of heads) { const on = w.fields.has(th.dataset.column ?? ''); if (th.hasAttribute('data-edits') !== on) th.toggleAttribute('data-edits', on); }
  const names = heads.map(th => th.dataset.column ?? '');
  for (const row of rowsOf(el)) for (const cell of row.cells) {
    if (isTool(cell)) continue;
    if (!w.fields.has(cell.dataset.column ?? names[cell.cellIndex] ?? '')) { if (!cell.hasAttribute('aria-readonly')) { given.add(cell); set(cell, 'aria-readonly', true); } } else if (given.delete(cell)) cell.removeAttribute('aria-readonly');
  }
  for (const key of [...w.failed.keys()]) { const cell = seek(el, ...JSON.parse(key)); if (cell) set(cell, 'aria-invalid', true); else w.failed.delete(key); }
  for (const key of w.busy.keys()) { const cell = seek(el, ...JSON.parse(key)); if (cell) set(cell, 'aria-busy', true); }
  outcome(el);
  if (w.open && !w.open.cell.isConnected) {
    // the app drew the row again while a person types in it: the field goes on in the new cell, with what was typed
    const cell = find(el, w.open.row, w.open.column), mine = holder === el && nowhere(root), { input } = w.open;
    if (cell) { const { selectionStart: from, selectionEnd: to } = input; w.open.cell = cell; w.stop = cell; cell.append(w.open.field); if (mine) { input.focus({ preventScroll: true }); try { input.setSelectionRange(from, to); } catch { /* a number field has no caret that one can read */ } } if (input.getAttribute('aria-invalid') === 'true') complain(el); }
    else shut(el, false);
  }
  const stop = rove(el);
  // the row of the focus went, and nobody took it since
  if (holder !== el || !nowhere(root)) return;
  if (stop) return stop.focus({ preventScroll: true });
  const none = beside(el, '[data-el="none"]');
  if (none && isSeen(none)) { give(none, 'tabindex', -1); none.focus({ preventScroll: true }); } else beside(el, '[data-el="table"]')?.focus({ preventScroll: true });
}

// Escape is for the field before it is for what is round it: a dialog would close too, and the field in it would be left, which saves
globalThis.addEventListener?.('keydown', e => {
  const at = e.composedPath()[0], el = e.key === 'Escape' && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && at.closest?.(MINE);
  if (!el || !worlds.get(el)?.open?.field.contains(at)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  cancel(el);
}, true);

define(PART, {
  sync: draw,
  on: {
    focusin(e) {
      const el = partOf(e, PART), cell = el && cellOf(el, e.target);
      holder = cell && (e.target === cell || worldOf(el).open?.cell === cell) ? el : null;
    },
    focusout(e, root) {
      const el = partOf(e, PART);
      if (!e.relatedTarget && el && el === holder) setTimeout(() => { if (nowhere(root)) holder = null; });
      const mark = el && worldOf(el).open;
      if (!mark || !mark.field.contains(e.target) || mark.cell.contains(e.relatedTarget)) return;
      // the whole window can lose the focus, and then the field has it still
      setTimeout(() => { if (el.isConnected && worldOf(el).open === mark && !holds(el)) save(el, false); });
    },
    // the focus stays in the field: a press beside it, in the same cell or on what is wrong, does not leave it
    mousedown(e) { const el = partOf(e, PART), open = el && worldOf(el).open; if (open && e.target !== open.input && !open.input.contains(e.target) && (open.cell.contains(e.target) || e.target === mine(el, 'error'))) e.preventDefault(); },
    click(e, root) {
      const el = partOf(e, PART), cell = el && !e.defaultPrevented && cellOf(el, e.target), open = el && worldOf(el).open;
      if (!cell || isTool(cell) || cell === open?.cell || e.target.closest(`${WIDGET}, label`)) return;
      // words that a person has picked are there to be copied
      const picked = (root.getSelection?.() ?? document.getSelection());
      if (picked && !picked.isCollapsed && picked.toString().trim()) return;
      // what is wrong in another cell comes first
      if (open && !save(el, false)) return open.input.focus();
      const at = cell.isConnected ? cell : null;
      if (!at) return;
      if (isControlled(el)) return void at.focus();
      if (!start(el, at)) go(el, at);
    },
    input(e) {
      const el = partOf(e, PART), open = el && worldOf(el).open;
      if (!open || e.target !== open.input) return;
      open.input.setCustomValidity('');
      if (open.input.hasAttribute('aria-invalid') && open.input.validity.valid) calm(el, open.input);
    },
    keydown(e) {
      const el = partOf(e, PART), cell = el && !e.defaultPrevented && !e.isComposing && cellOf(el, e.target), { key } = e, graph = key.length === 1 && e.getModifierState('AltGraph'), ctrl = (e.ctrlKey || e.metaKey) && !graph;
      // AltGr is Ctrl and Alt on Windows, and it types a letter. 229: the key ends a word of an input method, and Safari does not say so in isComposing
      if (!cell || e.altKey && !graph || e.keyCode === 229) return;
      const { open } = worldOf(el);
      if (open && open.field.contains(e.target)) {
        if (ctrl || key !== 'Enter' && key !== 'Tab' && key !== 'F2') return;
        if (key === 'Enter' && e.target.localName === 'textarea' && e.shiftKey) return; // a new line
        if (e.repeat && key !== 'Tab') return e.preventDefault(); // the key that opened it, still down
        const to = key === 'Tab' ? nextField(el, cell, e.shiftKey ? -1 : 1) : null, { row, column } = open;
        if (key === 'Tab' && !to) { if (!save(el, true)) e.preventDefault(); return; } // at the last one the key goes on out of the table
        e.preventDefault();
        const place = to && [rowOf(to), columnOf(el, to)];
        if (!save(el, true) || key === 'F2') return;
        if (place) { const next = to.isConnected ? to : find(el, ...place); if (next && !start(el, next)) go(el, next); return; }
        const at = find(el, row, column) ?? worldOf(el).stop, down = at && goal(el, at, e.shiftKey ? 'ArrowUp' : 'ArrowDown', false);
        if (down) go(el, down);
        return;
      }
      if (MOVES.includes(key) && !e.shiftKey) {
        // up and down on a tick, an arrow or the button of a row are of their own parts
        if (e.target !== cell && (!isTool(cell) || !['ArrowRight', 'ArrowLeft'].includes(key)) || ctrl && !['Home', 'End'].includes(key)) return;
        const to = goal(el, cell, key, ctrl);
        e.preventDefault();
        if (to) go(el, to);
        return;
      }
      if (e.target !== cell) { if (key === 'Escape' && !isTool(cell)) { e.preventDefault(); go(el, cell); } return; }
      if (ctrl) return;
      if (['Enter', 'F2', ' '].includes(key)) {
        e.preventDefault();
        if (e.repeat) return;
        const inner = !fieldOf(el, cell) && toolOf(cell); // a link in a cell that one reads
        if (inner) inner.focus(); else start(el, cell);
      } else if (['Delete', 'Backspace'].includes(key)) { e.preventDefault(); if (fieldOf(el, cell)) start(el, cell, { empty: fieldOf(el, cell).querySelector('select') === null }); } else if (key.length === 1) start(el, cell); // the letter itself goes into the field
    },
  },
});
/** Is something open, on its way, or not saved? An app asks it before a person leaves the page. */
export const isUnsaved = el => { const { open, busy, failed } = worldOf(el); return busy.size > 0 || failed.size > 0 || !!open && open.input.value !== open.value; };
