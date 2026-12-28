#!/usr/bin/env node
// Planted faults in the help button and the split button: each must make a test of ui/tests/lib-help-button.spec.ts or lib-split-button.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-13.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const help = { spec: 'lib-help-button', file: 'help-button.js' }, split = { spec: 'lib-split-button', file: 'split-button.js' };
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { ...help, name: 'the button does not say that it is closed', from: "set(button, 'aria-expanded', isOpen(box));", to: '', test: 'by key' },
  { ...help, name: 'the button does not say what it opens', from: "give(button, 'aria-controls', box.id);", to: '', test: 'by key' },
  { ...help, name: 'the box has no role', from: "give(box, 'role', 'note');", to: '', test: 'by key' },
  { ...help, name: 'the role of the app goes', from: "give(box, 'role', 'note');", to: "set(box, 'role', 'note');", test: 'the app says no' },
  { ...help, name: 'a button with no target opens nothing', from: "give(button, 'popovertarget', idOf(box, root));", to: '', test: 'the app says no' },
  { ...help, name: 'controlled, and the library writes', from: ' || isControlled(box)', to: '', test: 'the app says no' },
  { ...help, name: 'the box stays when the focus goes on from the sign', from: 'box.hidePopover();', to: ';', test: 'words alone' },
  { ...help, name: 'a click on the words closes them', from: 'if (partOf(e, PART) && e.composedPath().includes(e.relatedTarget)) return;', to: '', test: 'a click on the words' },
  { ...help, name: 'a click on the words closes them in a shadow root', from: 'e.composedPath().includes(e.relatedTarget)', to: 'e.relatedTarget?.contains(partOf(e, PART))', test: 'in a shadow root whose place' },
  { ...help, name: 'the box goes when the focus goes into it', from: '&& !box.contains(to)', to: '', test: 'by key' },
  { ...help, name: 'the focus is called back from the field', from: 'box.hidePopover();', to: '{ box.hidePopover(); button.focus(); }', test: 'words alone' },
  { ...help, name: 'the box stays when the focus goes on from what is in it', from: 'shared.focusout(e, root);', to: '', test: 'by key' },
  { ...help, name: 'no place, no Escape, no word to the app', from: '...shared,', to: '', test: 'by key' },
  { ...help, name: 'the box is not fixed', file: 'hang.css', from: '[data-part="help-button"] [data-el="box"][popover], ', to: '', test: 'the box hangs' },
  { ...help, name: 'data-from is not heard', file: 'hang.js', from: "rtl !== (box.dataset.from === 'end')", to: 'rtl', test: 'data-from' },
  { ...split, name: 'the menu hangs on the arrow alone', file: 'hang.js', from: 'const r = holderOf(box, at).getBoundingClientRect(), { clientWidth', to: 'const r = at.getBoundingClientRect(), { clientWidth', test: 'the menu hangs on both' },
  { ...split, name: 'the menu does not go along with the pair', file: 'hang.js', from: 'const r = holderOf(box, at).getBoundingClientRect(), now', to: 'const r = at.getBoundingClientRect(), now', test: 'a level below' },
  { ...split, name: 'a level below hangs on the pair', file: 'hang.js', from: '${PAIR} > [data-part="menu"]`) && box.parentElement', to: '${PAIR} [data-part="menu"]`) && box.closest(PAIR)', test: 'a level below' },
  { ...split, name: 'a tooltip of the arrow hangs on the pair', file: 'hang.js', from: '${PAIR} > [data-part="menu"]`', to: '${PAIR} > *`', test: 'another box' },
  { ...split, name: 'the menu is as narrow as its words', file: 'split-button.css', from: 'min-width: min(var(--hang-at, 0px), var(--hang-wide, 100vw));', to: '', test: 'the menu hangs on both' },
  { ...split, name: 'busy, and the arrow is on', from: "set(more, 'aria-disabled', true);", to: '', test: 'busy' },
  { ...split, name: 'busy, and the menu stays', from: 'hide(menu);', to: ';', test: 'while the main action' },
  { ...split, name: 'ready, and the arrow stays off', from: 'more.removeAttribute(name);', to: ';', test: 'while the main action' },
  { ...split, name: 'an arrow that the app turned off comes on', from: '!busy && more.hasAttribute(WAITS)', to: '!busy', test: 'while the main action' },
  { ...split, name: 'an arrow that the app turned off is taken as its own', from: 'busy && !isOff(more)', to: 'busy', test: 'while the main action' },
  { ...split, name: 'the main button does not get smaller', file: 'split-button.css', from: 'flex: 1 1 auto; min-width: 0;', to: 'flex: 1 0 auto;', test: 'never wider' },
  { ...split, name: 'the main button does not grow', file: 'split-button.css', from: 'flex: 1 1 auto; min-width: 0;', to: 'flex: 0 1 auto; min-width: 0;', test: 'never wider' },
  { ...split, name: 'two heights', file: 'split-button.css', from: 'align-items: stretch;', to: 'align-items: start;', test: 'never wider' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.spec, '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `13.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
