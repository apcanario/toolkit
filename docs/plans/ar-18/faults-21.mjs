#!/usr/bin/env node
// Planted faults in the tree, and in the two panes: each must make a test of ui/tests/lib-tree.spec.ts or lib-two-panes.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-21.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TREE = 'lib-tree', PANES = 'lib-two-panes';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: 'the arrow into a branch does not open it', in: TREE, file: 'tree.js', from: 'else turn(el, line, true, root); }', to: '}', test: 'in the document: by key' },
  { name: 'the arrow back never closes', in: TREE, file: 'tree.js', from: 'if (open) turn(el, line, false, root); else above(line)?.focus();', to: 'above(line)?.focus();', test: 'in the document: by key' },
  { name: 'the arrow back does not go to the branch', in: TREE, file: 'tree.js', from: 'else above(line)?.focus();', to: '', test: 'in the document: by key' },
  { name: 'down goes past what is closed into it', in: TREE, file: 'tree.js', from: '...isOpen(line) && groupOf(line) ?', to: '...groupOf(line) ?', test: 'in the document: by key' },
  { name: 'End goes to the last one but one', in: TREE, file: 'tree.js', from: 'End: list.length - 1', to: 'End: list.length - 2', test: 'in the document: by key' },
  { name: 'an arrow chooses', in: TREE, file: 'tree.js', from: 'list[to]?.focus(); }', to: 'list[to]?.focus(); if (list[to]) pick(el, list[to], root, KIND); }', test: 'in the document: by key' },
  { name: 'from right to left the arrows are the same', in: TREE, file: 'tree.js', from: '=== \'rtl\' ?', to: '=== \'none\' ?', test: 'from right to left' },
  { name: 'letters do not make a word', in: TREE, file: 'letters.js', from: '? typed.text + key : key,', to: '? key : key,', test: 'by letter' },
  { name: 'the same letter stays where it is', in: TREE, file: 'letters.js', from: '(new Set(start).size === 1 ?', to: '(false ?', test: 'by letter' },
  { name: 'an accent counts', in: TREE, file: 'letters.js', from: '.normalize(\'NFD\').replace(/\\p{M}/gu, \'\')', to: '', test: 'by letter' },
  { name: 'a space in a word chooses', in: TREE, file: 'tree.js', from: '(key !== \' \' || isTyping(el, e.timeStamp))', to: 'key !== \' \'', test: 'by letter' },
  { name: 'letters are one word for ever', in: TREE, file: 'letters.js', from: 'now - typed.at < SOON', to: 'true', test: 'by letter' },
  { name: 'a letter does not go round to the top', in: TREE, file: 'letters.js', from: '[...list.slice(from), ...list.slice(0, from)]', to: 'list.slice(from)', test: 'by letter' },
  { name: 'one that is off is chosen', in: TREE, file: 'core.js', from: 'if (isOff(item) || (!many', to: 'if ((!many', test: 'Enter and Space' },
  { name: 'a press on the arrow chooses', in: TREE, file: 'tree.js', from: 'if (e.target.closest(\'[data-el="turn"]\') && groupOf(line))', to: 'if (false)', test: 'Enter and Space' },
  { name: 'a press on the empty place of an arrow does nothing', in: TREE, file: 'tree.js', from: '&& groupOf(line)) turn(el', to: ') turn(el', test: 'Enter and Space' },
  { name: 'Tab comes in at the first one', in: TREE, file: 'tree.js', from: 'return on && shown(on);', to: 'return null;', test: 'one stop' },
  { name: 'each line is a stop', in: TREE, file: 'tree.js', from: 'if (one !== stop) set(one, \'tabindex\', -1)', to: 'set(one, \'tabindex\', 0)', test: 'one stop' },
  { name: 'the way in stays where one left', in: TREE, file: 'tree.js', from: '!el.contains(e.relatedTarget)) stopAt', to: 'false) stopAt', test: 'one stop' },
  { name: 'a closed branch says nothing of the chosen one', in: TREE, file: 'tree.js', from: '!!group?.contains(on) && !isOpen(line)', to: 'false', test: 'a closed branch says' },
  { name: 'an open branch says it too', in: TREE, file: 'tree.js', from: '!!group?.contains(on) && !isOpen(line)', to: '!!group?.contains(on)', test: 'a closed branch says' },
  { name: 'the focus is lost when a branch closes', in: TREE, file: 'tree.js', from: 'if (held && seen !== held) seen', to: 'if (false) seen', test: 'when a branch closes' },
  { name: 'nobody hears that the app opens a branch', in: TREE, file: 'tree.js', from: 'attributeFilter: [\'aria-expanded\']', to: 'attributeFilter: [\'title\']', test: 'when a branch closes' },
  { name: 'no levels for a screen reader', in: TREE, file: 'tree.js', from: 'give(group, \'role\', \'group\');', to: '', test: 'a screen reader' },
  { name: 'a line does not own its list', in: TREE, file: 'tree.js', from: 'set(line, \'aria-owns\', idOf(group, root));', to: '', test: 'a screen reader' },
  { name: 'the words of the wait never come', in: TREE, file: 'tree.js', from: 'waits.hidden = !busy;', to: 'waits.hidden = true;', test: 'things that come later' },
  { name: 'a line with no list says that it is closed', in: TREE, file: 'tree.js', from: 'line.removeAttribute(\'aria-expanded\'); line', to: 'line', test: 'things that come later' },
  { name: 'the app cannot refuse', in: TREE, file: 'tree.js', from: ' || !yes) return;', to: ') return;', test: 'the app says no' },
  { name: 'it writes where the app draws', in: TREE, file: 'tree.js', from: 'if (line && !isControlled(el)) stopAt', to: 'if (line) stopAt', test: 'the app says no' },
  { name: 'the focus is lost when the app draws the tree again', in: TREE, file: 'tree.js', from: 'redrawn(el, line, id, root, focused,', to: 'redrawn(el, line, id, root, false,', test: 'an app that draws the tree' },
  { name: 'a key in a field is of the tree', in: TREE, file: 'tree.js', from: '!line.matches(LINE) ||', to: '', test: 'a key with Control' },
  { name: 'a key with Control is of the tree', in: TREE, file: 'tree.js', from: 'e.ctrlKey || ', to: '', test: 'a key with Control' },
  { name: 'a long name goes out of the page', in: TREE, file: 'tree.css', from: 'min-width: 0; overflow-wrap: anywhere;', to: '', test: 'long names' },
  { name: 'with no script what is closed is not there', in: TREE, file: 'tree.css', from: '{ display: block !important; }', to: '{ }', test: 'with no script' },

  { name: 'a step of the key is another one', in: PANES, file: 'two-panes.js', from: 'STEP = 2', to: 'STEP = 5', test: 'in the document: by key' },
  { name: 'Home does nothing', in: PANES, file: 'two-panes.js', from: 'else if (key === \'Home\') put(el, { value: 0 }, \'key\');', to: '', test: 'in the document: by key' },
  { name: 'no least size for the second pane', in: PANES, file: 'two-panes.js', from: '(long - bar - least(child(el, \'second\')))', to: '(long - bar)', test: 'in the document: by key' },
  { name: 'no least size for the first pane', in: PANES, file: 'two-panes.js', from: 'const min = Math.min(100, least(child(el, \'first\')) / long * 100);', to: 'const min = 0;', test: 'in the document: by key' },
  { name: 'Enter closes and does not bring back', in: PANES, file: 'two-panes.js', from: 'isShut(el) ? { value: worldOf(el).wish }', to: 'isShut(el) ? { value: 0 }', test: 'in the document: by key' },
  { name: 'a closed pane can still be reached', in: PANES, file: 'two-panes.js', from: 'if (first.hidden !== shut) first.hidden = shut;', to: '', test: 'a focus in the pane' },
  { name: 'the app hears moves that are none', in: PANES, file: 'two-panes.js', from: '&& !(ends && by === \'drag\')) return;', to: '&& false) return;', test: 'in the document: by key' },
  { name: 'the bar is no stop', in: PANES, file: 'two-panes.js', from: 'set(bar, \'tabindex\', isOff(bar) ? -1 : 0);', to: 'set(bar, \'tabindex\', -1);', test: 'in the document: by key' },
  { name: 'from right to left the arrows are the same', in: PANES, file: 'two-panes.js', from: 'ArrowLeft: rtl ? 1 : -1', to: 'ArrowLeft: -1', test: 'from right to left' },
  { name: 'from right to left a drag goes the other way', in: PANES, file: 'two-panes.js', from: '=== \'rtl\' ? -gone : gone', to: '=== \'none\' ? -gone : gone', test: 'from right to left' },
  { name: 'with the bar lying down the arrows to the side move it', in: PANES, file: 'two-panes.js', from: '{ ArrowUp: -1, ArrowDown: 1 }', to: '{ ArrowUp: -1, ArrowDown: 1, ArrowRight: 1 }', test: 'one under the other' },
  { name: 'a drag looks at the wrong way', in: PANES, file: 'two-panes.js', from: 'isDown(el) ? e.clientY : e.clientX', to: 'e.clientX', test: 'one under the other' },
  { name: 'the app does not hear that a drag is over', in: PANES, file: 'two-panes.js', from: '{ value: +bar.getAttribute(\'aria-valuenow\') }, \'drag\');', to: '{ value: +bar.getAttribute(\'aria-valuenow\') }, \'drag\', false);', test: 'a drag moves it' },
  { name: 'nothing says that it is held', in: PANES, file: 'two-panes.js', from: 'if (!isControlled(el)) set(bar, \'data-held\', \'\');', to: '', test: 'a drag moves it' },
  { name: 'each move says that it is the last', in: PANES, file: 'two-panes.js', from: 'px / long * 100 }, \'drag\', false)', to: 'px / long * 100 }, \'drag\')', test: 'a drag moves it' },
  { name: 'a drag never closes', in: PANES, file: 'two-panes.js', from: 'if (mayShut(el) && px <', to: 'if (false && px <', test: 'a drag to under half' },
  { name: 'it comes back at its least size after a drag', in: PANES, file: 'two-panes.js', from: '{ worldOf(el).wish = was; put(el, { open: false }, \'drag\', false); }', to: '{ put(el, { open: false }, \'drag\', false); }', test: 'a drag to under half' },
  { name: 'a press does nothing', in: PANES, file: 'two-panes.js', from: 'if (keep) flip(el, \'press\');', to: '', test: 'a press with no move' },
  { name: 'a hand that trembles moves it', in: PANES, file: 'two-panes.js', from: 'STILL = 3', to: 'STILL = 0', test: 'a press with no move' },
  { name: 'data-stays says nothing', in: PANES, file: 'two-panes.js', from: '!el.hasAttribute(\'data-stays\')', to: 'true', test: 'a press with no move' },
  { name: 'a move that the browser took away stays', in: PANES, file: 'two-panes.js', from: 'else if (!keep) { worldOf(el).wish = was; put(el, shut ? { open: false } : { value: was }, \'drag\'); }', to: 'else if (!keep) {}', test: 'a finger moves it' },
  { name: 'a finger scrolls the page', in: PANES, file: 'two-panes.css', from: 'touch-action: none;', to: '', test: 'a finger moves it' },
  { name: 'the ends stay those of the first window', in: PANES, file: 'two-panes.js', from: 'sizes.observe(one);', to: '', test: 'the window gets smaller' },
  { name: 'the panes stay beside each other with no room', in: PANES, file: 'two-panes.js', from: 'toggle(el, \'data-under\', under);', to: '', test: 'the window gets smaller' },
  { name: 'the place is lost in a small window', in: PANES, file: 'two-panes.js', from: 'w.wrote = String(value);', to: 'w.wrote = null;', test: 'the window gets smaller' },
  { name: 'a closed pane stays closed where there is no bar', in: PANES, file: 'two-panes.js', from: 'shut = isShut(el) && !under,', to: 'shut = isShut(el),', test: 'the window gets smaller' },
  { name: 'the focus is lost in the pane that closes', in: PANES, file: 'two-panes.js', from: 'if (shut && first.contains(at))', to: 'if (false)', test: 'a focus in the pane' },
  { name: 'the bar has no name', in: PANES, file: 'two-panes.js', from: 'set(bar, name, first.getAttribute(name));', to: '', test: 'a screen reader' },
  { name: 'the bar does not say that it is closed', in: PANES, file: 'two-panes.js', from: 'shut && bar.dataset.shut || ', to: '', test: 'a screen reader' },
  { name: 'the ends of a closed one do not hold its value', in: PANES, file: 'two-panes.js', from: 'shut ? 0 : round(ends.min)', to: 'round(ends.min)', test: 'a screen reader' },
  { name: 'a number of the app is not read', in: PANES, file: 'two-panes.js', from: 'w.wish = +said;', to: ';', test: 'the app moves it' },
  { name: 'place() leaves it closed', in: PANES, file: 'two-panes.js', from: 'worldOf(el).wish = value; toggle(el, \'data-folded\', false);', to: 'worldOf(el).wish = value;', test: 'the app moves it' },
  { name: 'a bar that is off moves', in: PANES, file: 'two-panes.js', from: '&& !isOff(bar) ?', to: '?', test: 'off: no stop' },
  { name: 'the app cannot refuse', in: PANES, file: 'two-panes.js', from: '  if (!yes) return;\n', to: '', test: 'off: no stop' },
  { name: 'a key with Shift is of the bar', in: PANES, file: 'two-panes.js', from: ' || e.shiftKey) return;', to: ') return;', test: 'a key with Control' },
  { name: 'a key that is held closes and opens', in: PANES, file: 'two-panes.js', from: 'if (!e.repeat) flip', to: 'flip', test: 'a key with Control' },
  { name: 'with no script a pane that is closed is not there', in: PANES, file: 'two-panes.css', from: '[hidden] { display: block !important; }', to: '[hidden] { }', test: 'with no script' },
  { name: 'an inner bar moves the outer one', in: PANES, file: 'two-panes.js', from: 'const child = (el, name) => [...el.children].find(one => one.dataset.el === name);', to: 'const child = (el, name) => el.querySelector(`[data-el="${name}"]`);', test: 'two panes in a pane' },
  { name: 'under each other it is laid out side by side for a moment', in: PANES, file: 'two-panes.js', from: '  const s = getComputedStyle(el), r =', to: '  el.toggleAttribute(\'data-under\', false); void document.documentElement.offsetHeight; scrollBy(0, 0); const s = getComputedStyle(el), r =', test: 'under each other, a change' },
  { name: 'the bar of a controlled part begins at thirty', in: PANES, file: 'two-panes.js', from: 'if (isControlled(el) && now > 0)', to: 'if (false)', test: 'data-controlled: what' },
  { name: 'it writes on a controlled bar that is held', in: PANES, file: 'two-panes.js', from: 'if (!isControlled(el)) set(bar, \'data-held\', \'\');', to: 'set(bar, \'data-held\', \'\');', test: 'data-controlled: what' },
  { name: 'the focus is lost when the app draws the part again', in: PANES, file: 'two-panes.js', from: 'redrawn(el, bar, id, root, focused,', to: 'redrawn(el, bar, id, root, false,', test: 'an app that draws the part' },
  { name: 'a drag ends when the app draws the part again', in: PANES, file: 'two-panes.js', from: '  Object.assign(drag, { el: now, bar });', to: '  drag = null; return;', test: 'an app that draws the part' },
  { name: 'with too little height it runs over what comes after it', in: PANES, file: 'two-panes.css', from: ':where([data-part="two-panes"][data-way="down"]) { overflow: auto; }', to: '', test: 'one under the other with too' },
  { name: 'the focus is lost when the bar is off', in: PANES, file: 'two-panes.js', from: 'isOff(bar) ? -1 : 0', to: 'isOff(bar) ? \'\' : 0', test: 'off: no stop' },
  { name: 'under each other the bar has no width, and the two flicker', in: PANES, file: 'two-panes.css', from: 'visibility: hidden !important; }', to: 'display: none !important; }', test: 'that is wide by' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `21.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
