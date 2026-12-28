#!/usr/bin/env node
// Planted faults in the list that one puts in order, and in the count: each must make a test of ui/tests/lib-move-by-hand.spec.ts or lib-count.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-26.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MOVE = 'lib-move-by-hand', COUNT = 'lib-count';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: 'a step is not said', in: MOVE, file: 'move-by-hand.js', from: 'say(hand.el, \'text\', hand.row)', to: '0', test: 'by key: a handle' },
  { name: 'to take it is not said', in: MOVE, file: 'move-by-hand.js', from: 'else { take(el, row, root); say(el, \'taken\', row); }', to: 'else take(el, row, root);', test: 'by key: a handle' },
  { name: 'the end is not said', in: MOVE, file: 'move-by-hand.js', from: 'if (here) say(', to: 'if (false) say(', test: 'by key: a handle' },
  { name: 'the old place is one too low', in: MOVE, file: 'move-by-hand.js', from: 'replaceAll(\'{from}\', from + 1)', to: 'replaceAll(\'{from}\', from)', test: 'by key: a handle' },
  { name: 'the arrow goes the other way', in: MOVE, file: 'move-by-hand.js', from: '{ ArrowUp: -1, ArrowDown: 1 }', to: '{ ArrowUp: 1, ArrowDown: -1 }', test: 'by key: a handle' },
  { name: 'an arrow moves a row that nobody has', in: MOVE, file: 'move-by-hand.js', from: 'if (!held && !(handle && !isOff(handle) && e.altKey && way)) return;', to: 'if (!held && !(handle && way)) return;', test: 'by key: a handle' },
  { name: 'End goes nowhere', in: MOVE, file: 'move-by-hand.js', from: '{ Home: 0, End: Infinity }', to: '{ Home: 0 }', test: 'by key: a handle' },
  { name: 'a screen reader does not hear that it is in the hand', in: MOVE, file: 'move-by-hand.js', from: '  set(handle, \'aria-pressed\', true);\n', to: '', test: 'where the app draws' },
  { name: 'the line is not heard', in: MOVE, file: 'move-by-hand.js', from: 'give(line, \'role\', \'status\')', to: '0', test: 'axe finds nothing' },
  { name: 'the row does not go with the hand', in: MOVE, file: 'move-by-hand.css', from: 'translateY(var(--by, 0px))', to: 'none', test: 'by drag: the row' },
  { name: 'it goes out of the list', in: MOVE, file: 'move-by-hand.js', from: 'Math.max(first, Math.min(drag.y - drag.grab, under - high))', to: 'drag.y - drag.grab', test: 'by drag: the row' },
  { name: 'a press that trembles is a drag', in: MOVE, file: 'move-by-hand.js', from: 'STILL = 4', to: 'STILL = 1', test: 'by drag: the row' },
  { name: 'the app hears each step', in: MOVE, file: 'move-by-hand.js', from: '  draw(hand);\n  return true;', to: '  draw(hand);\n  send(el, {});\n  return true;', test: 'by drag: the row' },
  { name: 'the click after a drag takes it again', in: MOVE, file: 'move-by-hand.js', from: 'if (!button || skip || isOff(button)) return;', to: 'if (!button || isOff(button)) return;', test: 'by drag: the row' },
  { name: 'the click after Escape in a drag takes it', in: MOVE, file: 'move-by-hand.js', from: 'if (drag.on) over = drag.id;', to: '', test: 'Escape puts it back' },
  { name: 'Escape puts it down', in: MOVE, file: 'move-by-hand.js', from: 'if (key === \'Escape\') end(false);', to: 'if (key === \'Escape\') end(true);', test: 'Escape puts it back' },
  { name: 'an arrow moves what the finger has', in: MOVE, file: 'move-by-hand.js', from: 'else if (drag?.on) { /* the finger has it */ }', to: '', test: 'Escape puts it back' },
  { name: 'the buttons are always there', in: MOVE, file: 'move-by-hand.css', from: '[data-el="row"]:not([data-held]) > :is([data-el="up"], [data-el="down"]), ', to: '', test: 'by press: one on' },
  { name: 'a button that is off moves it', in: MOVE, file: 'move-by-hand.js', from: '[[\'up\', at === 0], [\'down\', at === end]]', to: '[]', test: 'by press: one on' },
  { name: 'the focus stays on a button that went', in: MOVE, file: 'move-by-hand.js', from: 'root.activeElement !== handle) handle.focus(', to: 'root.activeElement !== handle) 0 && handle.focus(', test: 'by press: one on' },
  { name: 'a key that is held takes it and puts it down', in: MOVE, file: 'move-by-hand.js', from: 'if (key === \'Enter\' && e.repeat && handle) return e.preventDefault();', to: '', test: 'Alt with an arrow' },
  { name: 'Alt leaves it in the hand', in: MOVE, file: 'move-by-hand.js', from: 'step(to); end(true); seeIt(row);', to: 'step(to); seeIt(row);', test: 'Alt with an arrow' },
  { name: 'Shift counts as nothing', in: MOVE, file: 'move-by-hand.js', from: 'e.metaKey || e.shiftKey ||', to: 'e.metaKey ||', test: 'Alt with an arrow' },
  { name: 'who goes on keeps it in the hand', in: MOVE, file: 'move-by-hand.js', from: '!hand.row.contains(at)) end(true);', to: '!hand.row.contains(at)) 0;', test: 'who goes on' },
  { name: 'two rows are in the hand', in: MOVE, file: 'move-by-hand.js', from: 'function take(el, row, root) {\n  end(true);', to: 'function take(el, row, root) {', test: 'who goes on' },
  { name: 'a no of the app counts for nothing', in: MOVE, file: 'move-by-hand.js', from: 'if (!go) return back();', to: '', test: 'the app says no' },
  { name: 'a write that fails is not heard', in: MOVE, file: 'move-by-hand.js', from: 'if (kept === false) back(); }, back);', to: 'if (kept === false) back(); }, () => {});', test: 'the app says no' },
  { name: 'a write that says false is not heard', in: MOVE, file: 'move-by-hand.js', from: 'if (kept === false) back();', to: '', test: 'the app says no' },
  { name: 'the other row stays in the hand when one goes back', in: MOVE, file: 'move-by-hand.js', from: 'if (hand?.el === el) end(false); home(held);', to: 'home(held);', test: 'the app says no' },
  { name: 'the focus goes with the old row', in: MOVE, file: 'move-by-hand.js', from: '    refocus(el, root);\n  },\n  gone', to: '  },\n  gone', test: 'an app that draws' },
  { name: 'the focus goes to the place and not to the row', in: MOVE, file: 'move-by-hand.js', from: 'rows.find(one => valueOf(one) === last.value) ??', to: '', test: 'an app that draws' },
  { name: 'a row that went is still in the hand', in: MOVE, file: 'move-by-hand.js', from: 'if (!hand.row.isConnected || !hand.el.contains(hand.row)) return open();', to: '', test: 'the new one comes later' },
  { name: 'it calls who went away', in: MOVE, file: 'move-by-hand.js', from: ': null; },\n    // a person goes on', to: ': last; },\n    // a person goes on', test: 'an app that draws' },
  { name: 'the app finds an order that it does not know', in: MOVE, file: 'move-by-hand.js', from: '    home(held);\n    send(el', to: '    send(el', test: 'where the app draws' },
  { name: 'a new order that did not come is said as done', in: MOVE, file: 'move-by-hand.js', from: 'place === at ? \'put\' : \'back\'', to: '\'put\'', test: 'where the app draws' },
  { name: 'a row that is off is dragged', in: MOVE, file: 'move-by-hand.js', from: '!e.isPrimary || isOff(handle) ||', to: '!e.isPrimary ||', test: 'a row that is off' },
  { name: 'a hidden row counts as a place', in: MOVE, file: 'move-by-hand.js', from: '.filter(row => !row.hidden)', to: '', test: 'a row that is off' },
  { name: 'a row jumps back and forth', in: MOVE, file: 'move-by-hand.js', from: 'top < half(rows[at - 1])', to: 'top < topOf(rows[at - 1]) + rows[at - 1].offsetHeight', test: 'rows of different' },
  { name: 'the page does not go on', in: MOVE, file: 'move-by-hand.js', from: 'if (by) box.scrollTop', to: 'if (false) box.scrollTop', test: 'a long list' },
  { name: 'by key it goes out of view', in: MOVE, file: 'move-by-hand.js', from: 'row.scrollIntoView({ block: \'nearest\' })', to: '0', test: 'a long list' },
  { name: 'a box that scrolls is not seen', in: MOVE, file: 'move-by-hand.js', from: '/auto|scroll/.test(getComputedStyle(up).overflowY)', to: 'false', test: 'a long list' },
  { name: 'a finger scrolls the page', in: MOVE, file: 'move-by-hand.css', from: 'touch-action: none; ', to: '', test: 'a finger: on' },
  { name: 'what the browser took is put down', in: MOVE, file: 'move-by-hand.js', from: 'pointercancel: e => lift(e, false)', to: 'pointercancel: e => lift(e, true)', test: 'a finger that' },
  { name: 'the time stays under the buttons', in: MOVE, file: 'move-by-hand.css', from: ', [data-part="move-by-hand"] [data-held]:has(> [data-el="up"]) > [data-el="end"]', to: '', test: 'nothing but the rows' },
  { name: 'a name is cut', in: MOVE, file: 'move-by-hand.css', from: 'overflow-wrap: anywhere;', to: 'white-space: nowrap;', test: 'nothing but the rows' },
  { name: 'one sees what is said', in: MOVE, file: 'move-by-hand.css', from: 'clip-path: inset(50%); ', to: '', test: 'nothing but the rows' },
  { name: 'no short number', in: COUNT, file: 'count.js', from: 'n > top ?', to: 'false ?', test: 'the number is short' },
  { name: '99 is cut', in: COUNT, file: 'count.js', from: 'n > top ?', to: 'n >= top ?', test: 'the number is short' },
  { name: 'a 0 stands there', in: COUNT, file: 'count.js', from: 'hideIt(el, n === 0);', to: '', test: 'the number is short' },
  { name: 'one hears the short number', in: COUNT, file: 'count.js', from: 'wordsFor(el, n)', to: 'wordsFor(el, Math.min(n, 99))', test: 'the number is short' },
  { name: 'no other limit', in: COUNT, file: 'count.js', from: '+most > 0 ? +most : MOST', to: 'MOST', test: 'another limit' },
  { name: 'each language has two forms', in: COUNT, file: 'plural.js', from: 'el.dataset[form] ?? el.dataset.text', to: '(count === 1 && el.dataset.one) || el.dataset.text', test: 'another limit' },
  { name: 'less than nothing is a number', in: COUNT, file: 'count.js', from: '!(n >= 0)', to: 'isNaN(n)', test: 'another limit' },
  { name: 'it stands over the picture', in: COUNT, file: 'count.css', from: 'bottom: 50%; ', to: 'top: 0; ', test: 'the words are heard' },
  { name: 'it stands at the left', in: COUNT, file: 'count.css', from: 'inset-inline-start: 50%;', to: 'left: 50%;', test: 'the words are heard' },
  { name: 'one sees the words', in: COUNT, file: 'count.css', from: 'width: 1px; height: 1px;', to: '', test: 'the words are heard' },
  { name: 'from right to left it is +99', in: COUNT, file: 'count.css', from: 'direction: ltr; unicode-bidi: isolate;', to: '', test: 'the words are heard' },
  { name: 'the end is said before the app has drawn', in: MOVE, file: 'move-by-hand.js', from: 'Promise.resolve(detail.until).then(look, look)', to: 'look()', test: 'the new one comes later' },
  { name: 'a mouse that was let go outside still drags', in: MOVE, file: 'move-by-hand.js', from: 'if (!e.buttons) { drag = null; return; }', to: '', test: 'a mouse that goes out' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `26.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
