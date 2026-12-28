#!/usr/bin/env node
// Planted faults in own columns, and in the cells to edit: each must make a test of ui/tests/lib-own-columns.spec.ts or lib-cells-to-edit.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-23.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OWN = 'lib-own-columns', CELLS = 'lib-cells-to-edit';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: 'the element of the focus moves too', in: OWN, file: 'own-columns.js', from: 'if (!keep) {', to: 'if (true) {', test: 'in the document: all by key' },
  { name: 'the lines do not follow', in: OWN, file: 'own-columns.js', from: '  arrange(list, lines);\n', to: '', test: 'in the document: all by key' },
  { name: 'the cells do not follow', in: OWN, file: 'own-columns.js', from: '    arrange(row, inOrder(cells, \'column\', order));\n', to: '', test: 'in the document: all by key' },
  { name: 'the names can go away', in: OWN, file: 'own-columns.js', from: 'if (tick.disabled !== stays(th)) tick.disabled = stays(th);', to: '', test: 'in the document: all by key' },
  { name: 'the first one can go before the names', in: OWN, file: 'own-columns.js', from: 'earlier: at <= 0', to: 'earlier: at < 0', test: 'in the document: all by key' },
  { name: 'the last one can go on', in: OWN, file: 'own-columns.js', from: 'later: at < 0 || at === free.length - 1', to: 'later: at < 0', test: 'in the document: all by key' },
  { name: 'each line is a stop', in: OWN, file: 'own-columns.js', from: 'line === w.stop ? 0 : -1', to: '0', test: 'in the document: all by key' },
  { name: 'the arrow keys go one too far', in: OWN, file: 'own-columns.js', from: 'ArrowDown: at + 1', to: 'ArrowDown: at + 2', test: 'in the document: all by key' },
  { name: 'where it is now is not said', in: OWN, file: 'own-columns.js', from: 'if (now) tell(now, column, \'moved\'', to: 'if (false) tell(now, column, \'moved\'', test: 'in the document: all by key' },
  { name: 'it says the place from nought', in: OWN, file: 'own-columns.js', from: '{ at: at + by + 1,', to: '{ at: at + by,', test: 'in the document: all by key' },
  { name: 'as it was does nothing', in: OWN, file: 'own-columns.js', from: 'clean(el, w.first), { reset: true }', to: 'columnsOf(el), { reset: true }', test: 'in the document: all by key' },
  { name: 'the way back is never off', in: OWN, file: 'own-columns.js', from: 'JSON.stringify(columnsOf(el)) === JSON.stringify(w.first)', to: 'false', test: 'in the document: all by key' },
  { name: 'the app hears no list', in: OWN, file: 'own-columns.js', from: '{ ...detail, columns }', to: '{ ...detail }', test: 'in the document: all by key' },
  { name: 'the cells of a column that is away stay', in: OWN, file: 'own-columns.js', from: 'if (cell.hidden !== th.hidden) cell.hidden = th.hidden;', to: '', test: 'a tick takes a column away' },
  { name: 'a column that is away can get wider', in: OWN, file: 'own-columns.js', from: 'wider: th.hidden || ', to: 'wider: ', test: 'a tick takes a column away' },
  { name: 'one press is 23 px', in: OWN, file: 'own-columns.js', from: 'STEP = 24', to: 'STEP = 23', test: 'wider and narrower' },
  { name: 'a number is cut', in: OWN, file: 'own-columns.js', from: ' && !cell.hasAttribute(\'data-number\')', to: '', test: 'wider and narrower' },
  { name: 'words are not cut', in: OWN, file: 'own-columns.css', from: 'max-width: 0;', to: '', test: 'wider and narrower' },
  { name: 'narrower goes on for ever', in: OWN, file: 'own-columns.js', from: 'if (got > wide + 1) least.set(column, got);', to: '', test: 'wider and narrower' },
  { name: 'a width is told that nobody sees', in: OWN, file: 'own-columns.js', from: 'if (Math.abs(got - wide) > 1) write(', to: 'if (false) write(', test: 'wider and narrower' },
  { name: 'wider does not end the end of narrower', in: OWN, file: 'own-columns.js', from: '{ least.delete(column); if', to: '{ if', test: 'wider and narrower' },
  { name: 'there is no most', in: OWN, file: 'own-columns.js', from: 'MOST = 640', to: 'MOST = 6400', test: 'wider and narrower' },
  { name: 'the padding comes on top', in: OWN, file: 'own-columns.css', from: 'box-sizing: border-box; ', to: '', test: 'wider and narrower' },
  { name: 'a wider one takes from its neighbours', in: OWN, file: 'own-columns.css', from: ' min-width: min(var(--wide), 80cqi);', to: '', test: 'all have a width' },
  { name: 'no column takes what is left', in: OWN, file: 'own-columns.js', from: 'put(th, \'data-loose\', th === loose);', to: '', test: 'all have a width' },
  { name: 'the one that a person changes takes what is left', in: OWN, file: 'own-columns.js', from: 'th.dataset.column !== worldOf(el).last', to: 'true', test: 'all have a width' },
  { name: 'a drag goes the wrong way from right to left', in: OWN, file: 'own-columns.js', from: '=== \'rtl\' ? -1 : 1', to: '=== \'rtl\' ? 1 : 1', test: 'a drag of the bar, rtl' },
  { name: 'a press that trembles is a drag', in: OWN, file: 'own-columns.js', from: 'STILL = 3', to: 'STILL = 1', test: 'a drag of the bar, ltr' },
  { name: 'Escape keeps the new width', in: OWN, file: 'own-columns.js', from: 'e.stopImmediatePropagation(); end(false);', to: 'e.stopImmediatePropagation(); end(true);', test: 'a drag of the bar, ltr' },
  { name: 'two quick presses do nothing', in: OWN, file: 'own-columns.js', from: 'if (at && at.th.dataset.wide)', to: 'if (false)', test: 'a drag of the bar, ltr' },
  { name: 'the app hears nothing of a drag', in: OWN, file: 'own-columns.js', from: 'if (keep) resize(el, column, wide);', to: 'if (keep) write(el, but(el, column, { wide }));', test: 'a drag of the bar, ltr' },
  { name: 'Escape goes on to the dialog', in: OWN, file: 'own-columns.js', from: 'e.preventDefault(); e.stopImmediatePropagation(); end(false);', to: 'end(false);', test: 'a drag in a dialog' },
  { name: 'the app cannot say no', in: OWN, file: 'own-columns.js', from: 'if (!send(el, { ...detail, columns })) return null;', to: 'send(el, { ...detail, columns });', test: 'the app says no' },
  { name: 'a tick changes before the app is asked', in: OWN, file: 'own-columns.js', from: '      tick.checked = hidden;\n', to: '', test: 'the app says no' },
  { name: 'a drag shows in a part that the app draws', in: OWN, file: 'own-columns.js', from: '      if (isControlled(el)) return;\n      set(th', to: '      set(th', test: 'the app says no' },
  { name: 'a column that is kept two times comes two times', in: OWN, file: 'own-columns.js', from: ' && columns.findIndex(it => it.column === one.column) === i', to: '', test: 'as they were kept' },
  { name: 'the names go away when that was kept', in: OWN, file: 'own-columns.js', from: '!!hidden && !stays(headOf(el, column))', to: '!!hidden', test: 'as they were kept' },
  { name: 'a new column does not come', in: OWN, file: 'own-columns.js', from: '...now.filter(it => !given.some(one => one.column === it.column))', to: '', test: 'as they were kept' },
  { name: 'the names go behind', in: OWN, file: 'own-columns.js', from: '[...now.filter(fast).map(it => whole.find(one => one.column === it.column)), ...whole.filter(one => !fast(one))]', to: 'whole', test: 'as they were kept' },
  { name: 'a part that is drawn again has the old columns', in: OWN, file: 'own-columns.js', from: 'el.isConnected ? el : id && root.getElementById(id)', to: 'el', test: 'the app draws the part again' },
  { name: 'a part that is drawn again forgets how it was', in: OWN, file: 'own-columns.js', from: 'if (now !== el) worlds.set(now, { ...w, stop: null });', to: '', test: 'the app draws the part again' },
  { name: 'what is below a row is as wide as before', in: OWN, file: 'own-columns.js', from: 'row.cells[0].colSpan = across;', to: ';', test: 'with ticks, a menu' },
  { name: 'a name takes the whole phone', in: OWN, file: 'own-columns.css', from: ':where(thead th[data-wide][data-stays]) {', to: ':where(nothing) {', test: 'axe finds nothing' },
  { name: 'it is no grid', in: CELLS, file: 'cells-to-edit.js', from: 'give(grid, \'role\', \'grid\');', to: '', test: 'from cell to cell by key' },
  { name: 'a cell that one reads does not say so', in: CELLS, file: 'cells-to-edit.js', from: 'give(cell, \'aria-readonly\', true);', to: ';', test: 'from cell to cell by key' },
  { name: 'the head does not say that one writes there', in: CELLS, file: 'cells-to-edit.js', from: 'if (th.hasAttribute(\'data-edits\') !== on) th.toggleAttribute(\'data-edits\', on);', to: '', test: 'from cell to cell by key' },
  { name: 'the old cell stays a stop', in: CELLS, file: 'cells-to-edit.js', from: 'if (w.stop && w.stop !== cell) set(w.stop, \'tabindex\', -1);', to: '', test: 'from cell to cell by key' },
  { name: 'End goes to the first one', in: CELLS, file: 'cells-to-edit.js', from: 'End: () => cells.at(-1) }', to: 'End: () => cells[0] }', test: 'from cell to cell by key' },
  { name: 'Ctrl and End stay in the row', in: CELLS, file: 'cells-to-edit.js', from: 'End: () => free(rows.at(-1)).at(-1)', to: 'End: () => cells.at(-1)', test: 'from cell to cell by key' },
  { name: 'ten rows are one', in: CELLS, file: 'cells-to-edit.js', from: 'PAGE = 10,', to: 'PAGE = 1,', test: 'from cell to cell by key' },
  { name: 'a letter opens nothing', in: CELLS, file: 'cells-to-edit.js', from: 'else if (key.length === 1) start(el, cell);', to: '', test: 'type as in a sheet' },
  { name: 'Enter stays where it is', in: CELLS, file: 'cells-to-edit.js', from: 'if (down) go(el, down);', to: '', test: 'type as in a sheet' },
  { name: 'Shift and Enter go down', in: CELLS, file: 'cells-to-edit.js', from: 'e.shiftKey ? \'ArrowUp\' : \'ArrowDown\'', to: '\'ArrowDown\'', test: 'type as in a sheet' },
  { name: 'the words are not picked', in: CELLS, file: 'cells-to-edit.js', from: '  input.select?.();\n', to: '', test: 'type as in a sheet' },
  { name: 'the field has no name', in: CELLS, file: 'cells-to-edit.js', from: 'if (!input.hasAttribute(\'aria-label\')) set(input', to: 'if (false) set(input', test: 'type as in a sheet' },
  { name: 'a value that did not change is sent', in: CELLS, file: 'cells-to-edit.js', from: 'value === old && !input.validity.badInput && !w.failed.has(key)', to: 'false', test: 'type as in a sheet' },
  { name: 'F2 goes down too', in: CELLS, file: 'cells-to-edit.js', from: '|| key === \'F2\') return;', to: ') return;', test: 'type as in a sheet' },
  { name: 'the value is not kept beside the words', in: CELLS, file: 'cells-to-edit.js', from: 'at.dataset.value = value;', to: ';', test: 'type as in a sheet' },
  { name: 'Tab goes out of the table', in: CELLS, file: 'cells-to-edit.js', from: 'const to = key === \'Tab\' ? nextField(el, cell, e.shiftKey ? -1 : 1) : null', to: 'const to = null', test: 'Tab in a field' },
  { name: 'Tab goes on and opens nothing', in: CELLS, file: 'cells-to-edit.js', from: 'if (next && !start(el, next)) go(el, next); return;', to: 'if (next) go(el, next); return;', test: 'Tab in a field' },
  { name: 'a cell of a list has the value and not its words', in: CELLS, file: 'cells-to-edit.js', from: 'input.selectedOptions[0]?.textContent.trim() ?? \'\'', to: 'input.value', test: 'Tab in a field' },
  { name: 'a press opens nothing', in: CELLS, file: 'cells-to-edit.js', from: 'if (!start(el, at)) go(el, at);', to: 'go(el, at);', test: 'one press opens' },
  { name: 'leaving throws away', in: CELLS, file: 'cells-to-edit.js', from: '!holds(el)) save(el, false);', to: '!holds(el)) shut(el, false);', test: 'one press opens' },
  { name: 'words that one picks open the cell', in: CELLS, file: 'cells-to-edit.js', from: 'if (picked && !picked.isCollapsed && picked.toString().trim()) return;', to: '', test: 'one press opens' },
  { name: 'one that cannot be changed opens', in: CELLS, file: 'cells-to-edit.js', from: 'cell.getAttribute(\'aria-readonly\') === \'true\' ? null : ', to: '', test: 'one press opens' },
  { name: 'Escape keeps what was typed', in: CELLS, file: 'cells-to-edit.js', from: 'e.preventDefault(); e.stopImmediatePropagation();\n  cancel(el);', to: 'e.preventDefault(); e.stopImmediatePropagation();\n  save(el);', test: 'Escape gives' },
  { name: 'Escape goes on to the dialog', in: CELLS, file: 'cells-to-edit.js', from: 'e.preventDefault(); e.stopImmediatePropagation();\n  cancel(el);', to: 'cancel(el);', test: 'Escape gives' },
  { name: 'Delete opens it with the old words', in: CELLS, file: 'cells-to-edit.js', from: 'input.value = empty ? \'\' : value;', to: 'input.value = value;', test: 'Escape gives' },
  { name: 'a wrong value is taken', in: CELLS, file: 'cells-to-edit.js', from: 'if (!input.checkValidity()) { complain(el); return false; }\n  const words', to: 'const words', test: 'a wrong value' },
  { name: 'nobody sees what is wrong', in: CELLS, file: 'cells-to-edit.js', from: 'if (!box.matches(\':popover-open\')) box.showPopover();', to: '', test: 'a wrong value' },
  { name: 'what is wrong hangs nowhere', in: CELLS, file: 'cells-to-edit.js', from: '  hang(box, cell, () => box.hidePopover());\n', to: '', test: 'a wrong value' },
  { name: 'the field does not say what is wrong', in: CELLS, file: 'cells-to-edit.js', from: 'set(input, \'aria-describedby\', idOf(box, root));', to: '', test: 'a wrong value' },
  { name: 'the error stays when it is right', in: CELLS, file: 'cells-to-edit.js', from: '&& open.input.validity.valid) calm(el, open.input);', to: '&& false) calm(el, open.input);', test: 'a wrong value' },
  { name: 'the words of the app are not shown', in: CELLS, file: 'cells-to-edit.js', from: 'input.validity.customError ? input.validationMessage : ', to: '', test: 'the app says no' },
  { name: 'the app cannot say no', in: CELLS, file: 'cells-to-edit.js', from: 'if (!go && !isControlled(el)) {', to: 'if (false) {', test: 'the app says no' },
  { name: 'the app cannot keep it closed', in: CELLS, file: 'cells-to-edit.js', from: 'if (!send(el, { open: true, row, column, cell })) return false;', to: 'send(el, { open: true, row, column, cell });', test: 'the app says no' },
  { name: 'one that is on its way opens', in: CELLS, file: 'cells-to-edit.js', from: 'cell.getAttribute(\'aria-busy\') === \'true\' || ', to: '', test: 'a write takes' },
  { name: 'the first one that is done ends the wait of all', in: CELLS, file: 'cells-to-edit.js', from: 'w.busy.delete(key); w.done = kept;', to: 'w.busy.clear(); w.done = kept;', test: 'a write takes' },
  { name: 'nothing is told of what is not saved', in: CELLS, file: 'cells-to-edit.js', from: 'busy.size > 0 || failed.size > 0 || ', to: '', test: 'a write takes' },
  { name: 'a false is a good end', in: CELLS, file: 'cells-to-edit.js', from: 'kept => done(kept !== false)', to: '() => done(true)', test: 'a write that fails, yes' },
  { name: 'a cell that failed says nothing', in: CELLS, file: 'cells-to-edit.js', from: 'if (cell) set(cell, \'aria-invalid\', true); } }', to: '} }', test: 'a write that fails, no' },
  { name: 'a bad end is forgotten when another one is good', in: CELLS, file: 'cells-to-edit.js', from: 'w.failed.size ? \'failed\' : w.done', to: 'w.done', test: 'a write that fails, no' },
  { name: 'it cannot be sent once more', in: CELLS, file: 'cells-to-edit.js', from: ' && !w.failed.has(key)) {', to: ') {', test: 'a write that fails, no' },
  { name: 'the last good value is lost', in: CELLS, file: 'cells-to-edit.js', from: 'was: good ? good.was : value', to: 'was: value', test: 'a write that fails, no' },
  { name: 'the unit is not written', in: CELLS, file: 'cells-to-edit.js', from: '(field.dataset.text ?? \'{value}\')', to: '\'{value}\'', test: 'the words of a cell' },
  { name: 'the app cannot give the words', in: CELLS, file: 'cells-to-edit.js', from: 'detail.words ?? words', to: 'words', test: 'the words of a cell' },
  { name: 'rows that are drawn again lose the focus', in: CELLS, file: 'cells-to-edit.js', from: 'if (stop) return stop.focus({ preventScroll: true });', to: 'if (stop) return;', test: 'draws the rows again' },
  { name: 'a field that is open is lost', in: CELLS, file: 'cells-to-edit.js', from: 'if (cell) { const { selectionStart', to: 'if (false) { const { selectionStart', test: 'draws the rows again' },
  { name: 'the caret goes to the front', in: CELLS, file: 'cells-to-edit.js', from: 'input.setSelectionRange(from, to);', to: 'input.setSelectionRange(0, 0);', test: 'draws the rows again' },
  { name: 'with no row left the focus is nowhere', in: CELLS, file: 'cells-to-edit.js', from: 'give(none, \'tabindex\', -1); none.focus({ preventScroll: true });', to: '', test: 'draws the rows again' },
  { name: 'a cell that is on its way does not say so', in: CELLS, file: 'cells-to-edit.js', from: 'if (cell) set(cell, \'aria-busy\', true); }\n  outcome', to: '}\n  outcome', test: 'while it hears' },
  { name: 'the arrows go the same way from right to left', in: CELLS, file: 'cells-to-edit.js', from: '=== \'rtl\' ? -1 : 1', to: '=== \'rtl\' ? 1 : 1', test: 'right to left' },
  { name: 'a column that is away takes the focus', in: CELLS, file: 'cells-to-edit.js', from: 'filter(cell => !cell.hidden)', to: 'filter(() => true)', test: 'right to left' },
  { name: 'a window that loses the focus saves', in: CELLS, file: 'cells-to-edit.js', from: 'worldOf(el).open === mark && !holds(el)', to: 'worldOf(el).open === mark', test: 'right to left' },
  { name: 'the arrows do not go into a tick', in: CELLS, file: 'cells-to-edit.js', from: 'if (tool) return tool.focus();', to: 'if (tool) return;', test: 'with ticks, a menu' },
  { name: 'a row that is below another one is a row', in: CELLS, file: 'cells-to-edit.js', from: ' && !row.hasAttribute(\'data-more\')', to: '', test: 'with ticks, a menu' },
  { name: 'a held key saves', in: CELLS, file: 'cells-to-edit.js', from: 'if (e.repeat && key !== \'Tab\') return e.preventDefault();', to: '', test: 'no row and no column' },
  { name: 'the row grows with the field', in: CELLS, file: 'cells-to-edit.css', from: 'position: absolute; ', to: '', test: 'no row and no column' },
  { name: 'what is wrong has no place', in: CELLS, file: 'hang.css', from: '[data-part="cells-to-edit"] [data-el="error"][popover], ', to: '', test: 'a wrong value' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `23.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
