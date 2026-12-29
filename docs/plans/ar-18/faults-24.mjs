#!/usr/bin/env node
// Planted faults in the huge table, and in the list to select: each must make a test of ui/tests/lib-huge-table.spec.ts or lib-list-to-select.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-24.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HUGE = 'lib-huge-table', LIST = 'lib-list-to-select';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: 'the app is asked for no rows before the first one', in: HUGE, file: 'huge-table.js', from: 'Math.max(0, first - AHEAD)', to: 'first', test: 'a small step' },
  { name: 'new rows come at each step', in: HUGE, file: 'huge-table.js', from: '.every(at => here.has(at))) return;', to: '.every(at => false)) return;', test: 'a small step' },
  { name: 'there is no room for the rows before', in: HUGE, file: 'huge-table.css', from: 'height: var(--before, 0px);', to: 'height: 0;', test: 'in the document: a scroll' },
  { name: 'there is no room for the rows after', in: HUGE, file: 'huge-table.css', from: 'height: var(--after, 0px);', to: 'height: 0;', test: 'in the document: a scroll' },
  { name: 'the head is not taken off', in: HUGE, file: 'huge-table.js', from: '+ box.scrollTop - head, high', to: '+ box.scrollTop, high', test: 'in the document: a scroll' },
  { name: 'the place has the digits of nobody', in: HUGE, file: 'huge-table.js', from: 'n.toLocaleString(own)', to: 'String(n)', test: 'in the document: a scroll' },
  { name: 'the head does not count as a row', in: HUGE, file: 'huge-table.js', from: '\'aria-rowcount\', total + 1', to: '\'aria-rowcount\', total', test: 'a screen reader' },
  { name: 'the number of a row is that of the page', in: HUGE, file: 'huge-table.js', from: 'placeOf(row) + 2);', to: 'i + 2);', test: 'a screen reader' },
  { name: 'the head has no number', in: HUGE, file: 'huge-table.js', from: 'if (head) set(head, \'aria-rowindex\', 1);', to: '', test: 'a screen reader' },
  { name: 'a long word makes its column wider', in: HUGE, file: 'huge-table.css', from: 'min-width: 0; max-width: 0; overflow', to: 'overflow', test: 'no column moves' },
  { name: 'the longest one is not heard', in: HUGE, file: 'huge-table.css', from: 'content: attr(data-longest)', to: 'content: ""', test: 'no column moves' },
  { name: 'a word takes a second line', in: HUGE, file: 'huge-table.css', from: 'tbody [data-at] > :is(th, td) { white-space: nowrap; }', to: 'tbody [data-at] > :is(th, td) { white-space: normal !important; }', test: 'no column moves' },
  { name: 'the tick in the head is for the rows that are here', in: HUGE, file: 'pick-rows.js', from: '  if (!hugeOf(el)) return take(el, ticksOf(el), on);\n', to: '  return take(el, ticksOf(el), on);\n', test: 'the tick in the head' },
  { name: 'the box in the head speaks of the rows that are here', in: HUGE, file: 'pick-rows.js', from: 'const huge = hugeOf(el), ticks', to: 'const huge = null, ticks', test: 'what is ticked stays' },
  { name: 'all of it is told again', in: HUGE, file: 'pick-rows.js', from: 'if (all !== on || listed.size) change', to: 'change', test: 'the tick in the head' },
  { name: 'how many there are is not known', in: HUGE, file: 'pick-rows.js', from: '?? hugeOf(el)?.dataset.total', to: '', test: 'the tick in the head' },
  { name: 'Shift takes the rows that are here', in: HUGE, file: 'pick-rows.js', from: 'if (!hugeOf(el)) return from < 0', to: 'return from < 0', test: 'Shift ticks all' },
  { name: 'no answer ticks nothing', in: HUGE, file: 'pick-rows.js', from: 'map(value => ({ value: String(value) })) : [tick];', to: 'map(value => ({ value: String(value) })) : [];', test: 'Shift ticks all' },
  { name: 'the row with the focus goes', in: HUGE, file: 'huge-table.js', from: 'held && placeOf(held) < total ? [placeOf(held)] : []', to: '[]', test: 'the row with the focus stays' },
  { name: 'no room under a row that stands alone', in: HUGE, file: 'huge-table.js', from: 'row.style.height = `${gap * w.high}px`;', to: '', test: 'the row with the focus stays' },
  { name: 'a row keeps the room that it had', in: HUGE, file: 'huge-table.js', from: 'row.style.removeProperty(\'height\');', to: '', test: 'the row with the focus stays' },
  { name: 'a key ticks what nobody sees', in: HUGE, file: 'huge-table.js', from: 'if ([\' \', \'Enter\'].includes(e.key) && !inSight(el, here)) show(el, here);', to: '', test: 'a key on a row' },
  { name: 'the box does not go along', in: HUGE, file: 'huge-table.js', from: '  show(el, at);\n  for', to: '  for', test: 'by key through' },
  { name: 'End is the last row that is here', in: HUGE, file: 'huge-table.js', from: 'End: most }[e.key]', to: 'End: Math.min(most, here + 30) }[e.key]', test: 'by key through' },
  { name: 'a page is ten rows', in: HUGE, file: 'huge-table.js', from: 'Math.max(1, Math.floor((room(el).high - room(el).head) / w.high) - 1)', to: '10', test: 'by key through' },
  { name: 'one that is off stops the arrows', in: HUGE, file: 'huge-table.js', from: 'to += way) {', to: 'to += 1e9) {', test: 'by key through' },
  { name: 'the last one is off and End goes nowhere', in: HUGE, file: 'huge-table.js', from: 'if (at === 0 || at === most) way = at ? -1 : 1;', to: '', test: 'by key through' },
  { name: 'Shift and an arrow far from the row tick another one', in: HUGE, file: 'huge-table.js', from: '{ show(el, to); if (!isOffAt', to: '{ if (!isOffAt', test: 'by key through' },
  { name: 'Shift and an arrow stop at one that is off', in: HUGE, file: 'huge-table.js', from: 'if (!isOffAt(to)) break;', to: 'break;', test: 'Shift and an arrow go past' },
  { name: 'who goes elsewhere is called back', in: HUGE, file: 'huge-table.js', from: '{ w.want = null; return; }\n  const row = rowAt(el, want.at);', to: '{ }\n  const row = rowAt(el, want.at);', test: 'who goes elsewhere' },
  { name: 'a late row that is off keeps the key', in: HUGE, file: 'huge-table.js', from: 'go(el, want.at, want.kind, want.way);', to: 'controlOf(row, want.kind)?.focus();', test: 'a row that is off is passed' },
  { name: 'a row that went and is late gives the focus to nobody', in: HUGE, file: 'huge-table.js', from: 'else if (total) w.want = { at: Math.min(place, total - 1), kind, way: 1, lost: true };', to: '', test: 'a row that is off is passed' },
  { name: 'Tab goes to a row that is out of view', in: HUGE, file: 'huge-table.js', from: 'if (part && stop && !inView(stop)) come(part, row);', to: '', test: 'the Tab key comes in' },
  { name: 'Tab forgets the row of before', in: HUGE, file: 'huge-table.js', from: 'stop && !inView(stop)', to: 'stop', test: 'the Tab key comes in' },
  { name: 'the button of another row than the tick', in: HUGE, file: 'work-table.js', from: '{ worldOf(el).stop = act; rove(el); }', to: '{ }', test: 'the Tab key comes in' },
  { name: 'the focus in the head moves the rows', in: HUGE, file: 'work-table.css', from: 'scroll-margin-block-start: calc(-1 * var(--held-top, 0px));', to: '', test: 'the Tab key comes in' },
  { name: 'after a sort one is in the middle', in: HUGE, file: 'huge-table.js', from: 'totalOf(el), { top: true }', to: 'totalOf(el)', test: 'a head sorts' },
  { name: 'no head says the order', in: HUGE, file: 'huge-table.js', from: 'head.setAttribute(\'aria-sort\', order)', to: '0', test: 'a head sorts' },
  { name: 'the app says no and is not heard', in: HUGE, file: 'huge-table.js', from: 'if (!el || e.defaultPrevented || e.target !== boxOf(el)', to: 'if (!el || e.target !== boxOf(el)', test: 'a head sorts' },
  { name: 'another list has the rows of before', in: HUGE, file: 'huge-table.js', from: 'ask(el, true);', to: 'ask(el);', test: 'another list' },
  { name: 'no rows, and a place', in: HUGE, file: 'huge-table.js', from: '}[name])) : \'\';', to: '}[name])) : \'0\';', test: 'another list' },
  { name: 'a new list begins where the old one was', in: HUGE, file: 'huge-table.js', from: 'if (boxOf(el)) boxOf(el).scrollTop = 0;', to: '', test: 'a head sorts' },
  { name: 'higher rows, and one is elsewhere', in: HUGE, file: 'huge-table.js', from: 'if (w.top) box.scrollTop = start + w.top * high;', to: '', test: 'rows that are higher' },
  { name: 'nobody hears of another height', in: HUGE, file: 'huge-table.js', from: 'Math.abs(high - w.high) > .01', to: 'false', test: 'rows that are higher' },
  { name: 'a key does not wait', in: HUGE, file: 'huge-table.js', from: '{ w.want = { at: to, kind, way, lost: false }; return; }', to: 'return;', test: 'rows on their way' },
  { name: 'the next key begins at the old row', in: HUGE, file: 'huge-table.js', from: 'at = w.want?.at ?? here', to: 'at = here', test: 'rows on their way' },
  { name: 'who scrolls away is called back', in: HUGE, file: 'huge-table.js', from: 'wheel(e) { const el = partOf(e, PART); if (el) worldOf(el).want = null; },', to: '', test: 'rows on their way' },
  { name: 'the focus goes to a row in the same place of the page', in: HUGE, file: 'huge-table.js', from: 'if (controlOf(row, kind)) giveBack(el, controlOf(row, kind)); else if (total)', to: 'if (!controlOf(row, kind) && total)', test: 'another list' },
  { name: 'the focus takes the box along', in: HUGE, file: 'work-table.js', from: 'if (box) { box.scrollTop = top; box.scrollLeft = left; }', to: '', test: 'an app that writes all rows anew a moment later' },
  { name: 'a row stands at the edge', in: HUGE, file: 'huge-table.js', from: 'if (middle) box', to: 'if (false) box', test: 'to a row of the list' },
  { name: 'a box with no height draws all', in: HUGE, file: 'huge-table.js', from: 'MOST = 200', to: 'MOST = 1e9', test: 'to a row of the list' },
  { name: 'it writes where the app draws', in: HUGE, file: 'huge-table.js', from: 'if (isControlled(el)) return;\n  set(gridOf', to: 'set(gridOf', test: 'data-controlled' },
  { name: 'the place is written where the app draws', in: HUGE, file: 'huge-table.js', from: 'if (!isControlled(el)) tell(el);', to: 'tell(el);', test: 'data-controlled' },
  { name: 'a press chooses nothing', in: LIST, file: 'list-to-select.js', from: 'if (row) pick(el, row, root, KIND); }', to: '}', test: 'in the document a press' },
  { name: 'one that is off keeps its mark', in: LIST, file: 'list-to-select.js', from: 'if (row !== on && isOff(row)) row.removeAttribute(KIND.state); else set', to: 'set', test: 'in the document a press' },
  { name: 'an arrow chooses', in: LIST, file: 'list-to-select.js', from: 'rows[Math.max(0, Math.min(to, rows.length - 1))]?.focus(); }', to: 'const goal = rows[Math.max(0, Math.min(to, rows.length - 1))]; goal?.focus(); if (goal) pick(el, goal, root, KIND); }', test: 'in the document by key' },
  { name: 'the arrows go round', in: LIST, file: 'list-to-select.js', from: 'rows[Math.max(0, Math.min(to, rows.length - 1))]?.focus();', to: 'rows[(to + rows.length) % rows.length]?.focus();', test: 'in the document by key' },
  { name: 'a hidden row is a step', in: LIST, file: 'list-to-select.js', from: '.filter(row => !row.hidden)', to: '', test: 'in the document by key' },
  { name: 'a key with Control is of the list', in: LIST, file: 'list-to-select.js', from: 'e.ctrlKey || ', to: '', test: 'in the document by key' },
  { name: 'Shift and an arrow go', in: LIST, file: 'list-to-select.js', from: 'if (e.shiftKey && !letter) return;', to: '', test: 'in the document by key' },
  { name: 'Tab comes in at the first one', in: LIST, file: 'list-to-select.js', from: 'rows.find(row => row.getAttribute(KIND.state) === \'true\') ?? rows[0]', to: 'rows[0]', test: 'one stop' },
  { name: 'each row is a stop', in: LIST, file: 'list-to-select.js', from: 'one === row ? 0 : -1', to: '0', test: 'one stop' },
  { name: 'the way in stays where one left', in: LIST, file: 'list-to-select.js', from: 'if (e.relatedTarget) out();', to: 'if (false) out();', test: 'one stop' },
  { name: 'an accent counts', in: LIST, file: 'letters.js', from: '.normalize(\'NFD\').replace(/\\p{M}/gu, \'\')', to: '', test: 'by letter' },
  { name: 'a space in a word chooses', in: LIST, file: 'list-to-select.js', from: '(key !== \' \' || isTyping(el, e.timeStamp))', to: 'key !== \' \'', test: 'by letter' },
  { name: 'a letter does nothing', in: LIST, file: 'list-to-select.js', from: 'if (to) to.focus();', to: 'if (false) to.focus();', test: 'by letter' },
  { name: 'it is no list', in: LIST, file: 'list-to-select.js', from: 'give(el, \'role\', \'listbox\');', to: '', test: 'a screen reader' },
  { name: 'two are chosen', in: LIST, file: 'list-to-select.js', from: 'set(row, KIND.state, row === on)', to: 'give(row, KIND.state, false)', test: 'a screen reader' },
  { name: 'the focus is lost with its row', in: LIST, file: 'list-to-select.js', from: 'if (row !== old && (nowhere(root) || root.activeElement === old)) row?.focus(', to: 'if (false) row?.focus(', test: 'a row that goes' },
  { name: 'the focus goes to the first row', in: LIST, file: 'list-to-select.js', from: 'rows[Math.min(w.at, rows.length - 1)]', to: 'rows[0]', test: 'a row that goes' },
  { name: 'a row that goes calls who went away', in: LIST, file: 'list-to-select.js', from: 'if (holder === el) holder = null;', to: '', test: 'a row that goes' },
  { name: 'it writes where the app draws it', in: LIST, file: 'list-to-select.js', from: 'if (row && !isControlled(el)) stopAt', to: 'if (row) stopAt', test: 'the app says no' },
  { name: 'a name is cut', in: LIST, file: 'list-to-select.css', from: 'min-width: 0; overflow-wrap: anywhere; }\n:where([data-part="list-to-select"] [data-el="end"])', to: 'white-space: nowrap; }\n:where([data-part="list-to-select"] [data-el="end"])', test: 'the rows stand' },
  { name: 'the second line stands beside the first', in: LIST, file: 'list-to-select.css', from: 'grid-column: 1 / -1; ', to: '', test: 'the rows stand' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `24.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
