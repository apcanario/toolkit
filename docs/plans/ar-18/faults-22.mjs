#!/usr/bin/env node
// Planted faults in the small question, and in the rows that open: each must make a test of ui/tests/lib-small-question.spec.ts or lib-open-rows.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-22.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SURE = 'lib-small-question', ROWS = 'lib-open-rows';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: 'the focus stays at the button when it opens', in: SURE, file: 'small-question.js', from: 'named(box, \'keep\')?.setAttribute(\'autofocus\', \'\');', to: '', test: 'in the document: all by key' },
  { name: 'the focus goes to the button that does it', in: SURE, file: 'small-question.js', from: 'named(box, \'keep\')?.setAttribute(\'autofocus\', \'\');', to: 'named(box, \'act\')?.setAttribute(\'autofocus\', \'\');', test: 'in the document: all by key' },
  { name: 'autofocus stays in the markup', in: SURE, file: 'small-question.js', from: 'named(e.target, \'keep\')?.removeAttribute(\'autofocus\');', to: '', test: 'in the document: all by key' },
  { name: 'autofocus stays when the app says no', in: SURE, file: 'small-question.js', from: 'if (on && e.defaultPrevented) named(box, \'keep\')?.removeAttribute(\'autofocus\');', to: '', test: 'the app says no' },
  { name: 'the way back does it', in: SURE, file: 'small-question.js', from: 'if (button.dataset.el === \'act\') answer(box, root); else hide(box);', to: 'answer(box, root);', test: 'in the document: all by key' },
  { name: 'a yes says no value', in: SURE, file: 'small-question.js', from: 'detail = { yes: true, value, at }', to: 'detail = { yes: true, at }', test: 'in the document: all by key' },
  { name: 'opening says no value', in: SURE, file: 'small-question.js', from: 'listens(PART, () => false, about)', to: 'listens(PART)', test: 'in the document: all by key' },
  { name: 'each button says that it is open', in: SURE, file: 'small-question.js', from: 'isOpen(box) && usedBy(box) === button', to: 'true', test: 'in the document: all by key' },
  { name: 'the buttons do not say that a box opens', in: SURE, file: 'small-question.js', from: 'give(button, \'aria-haspopup\', \'dialog\');', to: '', test: 'in the document: all by key' },
  { name: 'the box has no name', in: SURE, file: 'small-question.js', from: 'give(el, \'aria-labelledby\', idOf(ask, root));', to: ';', test: 'one box for many' },
  { name: 'what is lost is not said', in: SURE, file: 'small-question.js', from: 'if (text) give(el, \'aria-describedby\', idOf(text, root));', to: '', test: 'one box for many' },
  { name: 'it is no dialog', in: SURE, file: 'small-question.js', from: '  give(el, \'role\', \'dialog\');', to: '', test: 'one box for many' },
  { name: 'a held key answers', in: SURE, file: 'small-question.js', from: 'if (e.repeat && e.key === \'Enter\' && partOf(e, PART)) e.preventDefault();', to: '', test: 'a held Enter' },
  { name: 'the focus goes to the one before and not to the next', in: SURE, file: 'small-question.js', from: 'const from = (list, i) => [...list.slice(i + 1), ...list.slice(0, Math.max(i, 0)).reverse()];', to: 'const from = (list, i) => [...list.slice(0, Math.max(i, 0)).reverse(), ...list.slice(i + 1)];', test: 'the thing goes with' },
  { name: 'at the end of the list the focus is lost', in: SURE, file: 'small-question.js', from: ', ...list.slice(0, Math.max(i, 0)).reverse()]', to: ']', test: 'with no such button' },
  { name: 'a list that is drawn again has no heir', in: SURE, file: 'small-question.js', from: '(i >= 0 ? fresh[Math.min(i, fresh.length - 1)] : null)', to: 'null', test: 'the app draws the whole' },
  { name: 'the row that comes next is not asked', in: SURE, file: 'small-question.js', from: '\'button, a[href], input\'', to: '\'nothing\'', test: 'with no such button' },
  { name: 'a hidden thing gets the focus', in: SURE, file: 'small-question.js', from: '&& isSeen(one)', to: '', test: 'with no such button' },
  { name: 'a false is a good end', in: SURE, file: 'small-question.js', from: 'done(kept !== false)', to: 'done(true)', test: 'a bad end says' },
  { name: 'opened in code the focus is lost', in: SURE, file: 'small-question.js', from: 'list ? all(list, \'[data-act] button\') : []', to: '[]', test: 'opened in code' },
  { name: 'it writes the state of a controlled button', in: SURE, file: 'small-question.js', from: 'if (box && !isControlled(box)) {', to: 'if (box) {', test: 'an app that draws' },
  { name: 'the box has no place', in: SURE, file: 'hang.css', from: '[data-part="small-question"], ', to: '', test: 'one box for many' },
  { name: 'a press closes what is open and not its row', in: ROWS, file: 'open-rows.js', from: 'set(turn, \'aria-expanded\', on);\n  draw', to: 'draw', test: 'in the document: by key' },
  { name: 'what is below stays hidden', in: ROWS, file: 'open-rows.js', from: 'hideIt(more, !on || turn.closest(\'tr\').hidden);', to: 'hideIt(more, true);', test: 'in the document: by key' },
  { name: 'the arrow does not say what it opens', in: ROWS, file: 'open-rows.js', from: 'give(turn, \'aria-controls\', idOf(more, root));', to: '', test: 'in the document: by key' },
  { name: 'each arrow is a stop', in: ROWS, file: 'open-rows.js', from: 'turn === w.stop ? 0 : -1', to: '0', test: 'in the document: by key' },
  { name: 'End goes to the last one but one', in: ROWS, file: 'open-rows.js', from: 'End: turns.length - 1', to: 'End: turns.length - 2', test: 'in the document: by key' },
  { name: 'an arrow key goes one too far', in: ROWS, file: 'open-rows.js', from: 'ArrowDown: at + 1', to: 'ArrowDown: at + 2', test: 'in the document: by key' },
  { name: 'at the end the keys go on to nothing', in: ROWS, file: 'open-rows.js', from: 'Math.max(0, Math.min(to, turns.length - 1))', to: 'to', test: 'in the document: by key' },
  { name: 'ten rows are nine', in: ROWS, file: 'open-rows.js', from: 'PAGE = 10;', to: 'PAGE = 9;', test: 'in the document: by key' },
  { name: 'the app hears no row', in: ROWS, file: 'open-rows.js', from: '{ row: valueOf(turn), open: on,', to: '{ open: on,', test: 'in the document: by key' },
  { name: 'the arrow keys stop at one that is off', in: ROWS, file: 'open-rows.js', from: '!turn.disabled && !turn.closest(\'tr\').hidden', to: '!turn.closest(\'tr\').hidden', test: 'a press opens one' },
  { name: 'one that says nothing has no state', in: ROWS, file: 'open-rows.js', from: 'give(turn, \'aria-expanded\', false); ', to: '', test: 'in the document: by key' },
  { name: 'all at once opens hidden rows', in: ROWS, file: 'open-rows.js', from: '!turn.disabled && !turn.closest(\'tr\').hidden', to: '!turn.disabled', test: 'all at once' },
  { name: 'all at once never closes', in: ROWS, file: 'open-rows.js', from: 'on = !turns.every(isOpen)', to: 'on = true', test: 'all at once' },
  { name: 'the arrow in the head says nothing', in: ROWS, file: 'open-rows.js', from: 'set(every, \'aria-expanded\', free.length > 0 && free.every(isOpen));', to: '', test: 'all at once' },
  { name: 'with no rows it says that all are open', in: ROWS, file: 'open-rows.js', from: 'if (every.disabled !== !free.length) every.disabled = !free.length;', to: '', test: 'all at once' },
  { name: 'the app hears all rows and not those that change', in: ROWS, file: 'open-rows.js', from: 'rows: which.map(valueOf)', to: 'rows: turns.map(valueOf)', test: 'all at once' },
  { name: 'a sort leaves what is below behind', in: ROWS, file: 'table.js', from: 'row.hasAttribute(\'data-more\') && out.length', to: 'false', test: 'a sort takes' },
  { name: 'a hidden row leaves what is below there', in: ROWS, file: 'open-rows.js', from: '!on || turn.closest(\'tr\').hidden', to: '!on', test: 'a sort takes' },
  { name: 'the body shows while it is on its way', in: ROWS, file: 'open-rows.js', from: 'is === \'work\' || is === \'failed\'', to: 'is === \'failed\'', test: 'what comes late' },
  { name: 'the body shows after a bad end', in: ROWS, file: 'open-rows.js', from: 'is === \'work\' || is === \'failed\'', to: 'is === \'work\'', test: 'what comes late' },
  { name: 'to load it again tells nobody', in: ROWS, file: 'open-rows.js', from: 'if (turn && moreOf(turn) === more) send(', to: 'if (false) send(', test: 'what comes late' },
  { name: 'the table takes a button of a row for its own', in: ROWS, file: 'work-table.js', from: '!e.target.closest?.(\'tbody\') && ', to: '', test: 'a wait, a button' },
  { name: 'from the arrow Tab goes to the button of another row', in: ROWS, file: 'work-table.js', from: 'e.target.closest(\'[data-tick]\')?.parentElement', to: 'null?.parentElement', test: 'the menu of a row' },
  { name: 'from the button Shift and Tab go to another arrow', in: ROWS, file: 'open-rows.js', from: 'set(turn, \'tabindex\', 0);\n      w.stop', to: 'w.stop', test: 'the menu of a row' },
  { name: 'from the arrow Tab goes to another tick', in: ROWS, file: 'pick-rows.js', from: '\'[data-act], [data-tick]\'', to: '\'[data-act]\'', test: 'with ticks' },
  { name: 'a row that is drawn again loses the focus', in: ROWS, file: 'open-rows.js', from: 'old && turns.find(turn => valueOf(turn) === valueOf(old)) ||', to: '', test: 'a row that goes' },
  { name: 'a row that goes sends the focus to the top', in: ROWS, file: 'open-rows.js', from: 'turns[Math.min(w.at, turns.length - 1)]', to: 'turns[0]', test: 'a row that goes' },
  { name: 'a person who let go of a row is called back', in: ROWS, file: 'open-rows.js', from: 'if (nowhere(root)) holder = null;', to: '', test: 'a row that goes' },
  { name: 'what is below is as wide as the table', in: ROWS, file: 'open-rows.css', from: 'width: var(--held-wide, 100cqi);', to: 'width: 100%;', test: 'what is below a row is' },
  { name: 'what is below goes away with the columns', in: ROWS, file: 'open-rows.css', from: 'position: sticky; inset-inline-start: 0;', to: '', test: 'what is below a row is' },
  { name: 'a gone thing has no heir', in: SURE, file: 'small-question.js', from: '  mind(box, at, heir, root);\n', to: '', test: 'the thing goes with' },
  { name: 'the focus goes on for the button and not for the box', in: SURE, file: 'small-question.js', from: ' || box.contains(root.activeElement)) heir()', to: ') heir()', test: 'the thing goes with' },
  { name: 'the focus is called back from another place', in: SURE, file: 'small-question.js', from: 'else if (e.target !== at && !box.contains(e.target)) mine.stop();', to: '', test: 'a person who let go with' },
  { name: 'a person who let go is called back', in: SURE, file: 'small-question.js', from: 'setTimeout(() => { if (can(at)) mine.stop(); });', to: ';', test: 'a person who let go with' },
  { name: 'the focus in the box ends it', in: SURE, file: 'small-question.js', from: 'e.target !== at && !box.contains(e.target)', to: 'e.target !== at', test: 'the thing goes before' },
  { name: 'the end of the write is the first moment that one looks', in: SURE, file: 'small-question.js', from: '  mind(box, at, heir, root);\n  if (!detail.until) return end(box);\n', to: '  if (!detail.until) { mind(box, at, heir, root); return hide(box); }', test: 'the thing goes before' },
  { name: 'its new button is not known', in: SURE, file: 'small-question.js', from: 'fresh.find(one => value && valueOf(one) === value) ??', to: '', test: 'the app draws the row' },
  { name: 'the buttons do not say that they are off', in: SURE, file: 'small-question.js', from: '\'aria-disabled\', is === \'work\'', to: '\'aria-disabled\', false', test: 'a write that takes' },
  { name: 'it does not say that it is being done', in: SURE, file: 'small-question.js', from: 'now(box, is); }', to: 'now(box, is === \'work\' ? \'\' : is); }', test: 'a write that takes' },
  { name: 'the box closes at once while it is being done', in: SURE, file: 'small-question.js', from: 'if (!detail.until) return end(box);', to: 'return end(box);', test: 'a write that takes' },
  { name: 'it stays open when it is done', in: SURE, file: 'small-question.js', from: 'if (kept) end(box);', to: '', test: 'a bad end says' },
  { name: 'a bad end closes it', in: SURE, file: 'small-question.js', from: 'if (kept) end(box);', to: 'end(box);', test: 'a bad end says' },
  { name: 'a bad end is not said', in: SURE, file: 'small-question.js', from: 'kept ? \'\' : \'failed\'', to: '\'\'', test: 'a bad end says' },
  { name: 'the end of the first closes the question about the second', in: SURE, file: 'small-question.js', from: '|| keyOf(box) !== key) return;', to: ') return;', test: 'closed while it is' },
  { name: 'the next question still says that it is being done', in: SURE, file: 'small-question.js', from: 'isBusy(box) ? \'work\' : \'\'', to: 'writes.get(box)?.size ? \'work\' : \'\'', test: 'closed while it is' },
  { name: 'opened again it can be done twice', in: SURE, file: 'small-question.js', from: 'isBusy(box) ? \'work\' : \'\'', to: '\'\'', test: 'opened again' },
  { name: 'what is done is still being done for ever', in: SURE, file: 'small-question.js', from: 'writes.get(box).delete(key);', to: '', test: 'opened again' },
  { name: 'a yes that the app refuses closes it', in: SURE, file: 'small-question.js', from: 'if (!send(box, detail)) return;', to: 'send(box, detail);', test: 'the app says no' },
  { name: 'it writes the words of a controlled one', in: SURE, file: 'small-question.js', from: 'if (!isControlled(box)) { anew', to: 'if (true) { anew', test: 'an app that draws the state' },
  { name: 'the words name nothing', in: SURE, file: 'small-question.js', from: 'name(box); }', to: '}', test: 'one box for many' },
  { name: 'a sign in the name is read as a rule', in: SURE, file: 'small-question.js', from: 'replaceAll(\'{name}\', () => text)', to: 'replaceAll(\'{name}\', text)', test: 'one box for many' },
  { name: 'the words are those of the last thing', in: SURE, file: 'small-question.js', from: 'one.textContent = text ? one', to: 'if (text) one.textContent = text ? one', test: 'a button with no name' },
  { name: 'the wait is not told', in: ROWS, file: 'open-rows.js', from: 'if (is) set(wait, \'data-is\', is);', to: 'if (false) ;', test: 'what comes late' },
  { name: 'to load it again is always there', in: ROWS, file: 'open-rows.js', from: 'is !== \'failed\'', to: 'false', test: 'what comes late' },
  { name: 'a row closes in code round the focus, and nobody has it', in: ROWS, file: 'open-rows.js', from: '!(held && !isSeen(at))', to: 'true', test: 'a row that closes' },
  { name: 'the table takes the wait of a row for its own', in: ROWS, file: 'work-table.js', from: '!one.closest(\'tbody\')', to: 'true', test: 'a wait, a button' },
  { name: 'the app cannot say no', in: ROWS, file: 'open-rows.js', from: 'if (!send(el, detail)) return;', to: 'send(el, detail);', test: 'the app says no' },
  { name: 'in code it tells the app', in: ROWS, file: 'open-rows.js', from: '  set(turn, \'aria-expanded\', on);\n  draw(el, el.getRootNode());\n}\n\ndefine', to: '  turnTo(el, turn, on);\n}\n\ndefine', test: 'a row that closes' },
  { name: 'a button that is off takes the focus out of the box', in: SURE, file: 'small-question.js', from: '!last && isOpen(box) && box', to: 'false && box', test: 'the button is off, or' },
  { name: 'at a good end the focus goes to the first button', in: SURE, file: 'small-question.js', from: 'minded?.look(); hide(box);', to: 'hide(box);', test: 'the button is off, or' },
  { name: 'the focus is given back a second time', in: SURE, file: 'hang.js', from: ' && !given.delete(e.target)', to: '', test: 'the browser tells late' },
  { name: 'a press on another place is told late', in: SURE, file: 'small-question.js', from: 'if (!isOpen(box) && !path.includes(at) && !path.includes(box)) mine.stop();', to: '', test: 'the browser tells late' },
  { name: 'the ticks stand in a field below a row', in: ROWS, file: 'pick-rows.js', from: 'beside(el, `[data-el=', to: 'el.querySelector(`[data-el=', test: 'ticks stay' },
  { name: 'rows that are drawn again do not open', in: ROWS, file: 'open-rows.js', from: 'turns.every(turn => turn.isConnected) ? turns :', to: 'true ? turns :', test: 'the app draws the rows' },
  { name: 'a part that is drawn again does not open', in: ROWS, file: 'open-rows.js', from: 'el.isConnected ? el : id && root.getElementById(id)', to: 'el', test: 'the app draws the rows' },
  { name: 'a part that is drawn again loses the focus', in: ROWS, file: 'open-rows.js', from: 'if (now !== el) {', to: 'if (false) {', test: 'the app draws the rows' },
  { name: 'with no row left the focus is nowhere', in: ROWS, file: 'open-rows.js', from: 'give(none, \'tabindex\', -1); none.focus({ preventScroll: true });', to: '', test: 'all rows go' },
  { name: 'the table takes the focus of a row that the app hides', in: ROWS, file: 'work-table.js', from: ', tbody [data-more]\'', to: '\'', test: 'all rows go' },
  { name: 'the wait of the app is taken for that of the row', in: ROWS, file: 'open-rows.js', from: '!one.closest(\'[data-body]\')', to: 'true', test: 'a wait in what' },
  { name: 'a button of the app loads the row again', in: ROWS, file: 'open-rows.js', from: '&& !button.closest(\'[data-body]\')', to: '', test: 'a wait in what' },
  { name: 'a sort takes the order of a table in a row away', in: ROWS, file: 'table.js', from: 'all(head.closest(\'thead\'), \'th\')', to: 'all(el, \'thead th\')', test: 'a wait in what' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `22.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
