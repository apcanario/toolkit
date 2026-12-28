#!/usr/bin/env node
// Planted faults in the work table: each must make a test of ui/tests/lib-work-table.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-9.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "the wait does not hear its state", file: "work-table.js", from: "if (is) set(wait, 'data-is', is); else wait.removeAttribute('data-is');", to: "", test: "on its way" },
  { name: "an empty table stays", file: "work-table.js", from: "hideIt(box, empty);", to: "", test: "on its way" },
  { name: "nothing here is said while it loads", file: "work-table.js", from: "bare && !['work', 'failed'].includes(is)", to: "bare", test: "on its way" },
  { name: "nothing here is said after a bad end", file: "work-table.js", from: "!['work', 'failed'].includes(is)", to: "is !== 'work'", test: "on its way" },
  { name: "load again is always there", file: "work-table.js", from: "hideIt(again, is !== 'failed');", to: "", test: "on its way" },
  { name: "a row that is hidden counts", file: "work-table.js", from: ".filter(row => !row.hidden)", to: "", test: "on its way" },
  { name: "what loads is not busy", file: "work-table.js", from: "give(wait, 'data-region', idOf(named(el, 'grid'), root)); ", to: "", test: "on its way" },
  { name: "the look does not know that there are no rows", file: "work-table.js", from: "put(el, 'data-bare', bare);", to: "", test: "on its way" },
  { name: "each button is a stop", file: "work-table.js", from: "act === w.stop ? 0 : -1", to: "0", test: "by key" },
  { name: "the stop does not go with the focus", file: "work-table.js", from: "if (w.stop) set(w.stop, 'tabindex', -1); set(next, 'tabindex', 0); w.stop = next;", to: "", test: "by key" },
  { name: "the arrow down stays", file: "work-table.js", from: "ArrowDown: at + 1", to: "ArrowDown: at", test: "by key" },
  { name: "page down goes one row", file: "work-table.js", from: "const PART = 'work-table', ACT = 'tbody [data-act] button', PAGE = 10", to: "const PART = 'work-table', ACT = 'tbody [data-act] button', PAGE = 1", test: "by key" },
  { name: "End goes nowhere", file: "work-table.js", from: ", End: acts.length - 1", to: "", test: "by key" },
  { name: "over the end it is lost", file: "work-table.js", from: "acts[Math.max(0, Math.min(to, acts.length - 1))]?.focus();", to: "acts[to]?.focus();", test: "by key" },
  { name: "rows drawn again: the place and not the row", file: "work-table.js", from: "acts.find(act => valueOf(act) === valueOf(old))", to: "null", test: "never lost" },
  { name: "the focus stays at what is hidden", file: "work-table.js", from: "!(held && !isSeen(at) && !at.closest('tbody [data-tick], tbody [data-more]'))", to: "true", test: "never lost" },
  { name: "nothing here cannot take the focus", file: "work-table.js", from: "give(none, 'tabindex', -1);", to: "", test: "never lost" },
  { name: "the menu has no name", file: "work-table.js", from: "set(menu, 'aria-labelledby', idOf(act, root));", to: "", test: "one menu" },
  { name: "the row is not said", file: "work-table.js", from: "send(el, { row: valueOf(act), value, on, act, item });", to: ";", test: "one menu" },
  { name: "the button does not say that its menu is open", file: "work-table.js", from: "set(w.of, 'aria-expanded', e.newState === 'open');", to: ";", test: "one menu" },
  { name: "a row goes with the focus", file: "work-table.js", from: "if (lost && stop) return stop.focus();", to: "if (lost) return;", test: "never lost" },
  { name: "who went on is called back", file: "work-table.js", from: "if (nowhere(root)) holder = null;", to: "", test: "never lost" },
  { name: "the second press opens it again", file: "work-table.js", from: "|| closed) return;", to: ") return;", test: "one menu" },
  { name: "a press that ended elsewhere takes the next key", file: "work-table.js", from: "&& e.detail > 0", to: "", test: "not a mouse" },
  { name: "a second click leaves it open", file: "work-table.js", from: "if (same) return;", to: "", test: "not a mouse" },
  { name: "the menu stays at the old row", file: "work-table.js", from: "if (isOpen(menu)) { const same", to: "if (false) { const same", test: "not a mouse" },
  { name: "the menu goes with its button", file: "work-table.js", from: "follow(el, acts, root);", to: "", test: "focus stays" },
  { name: "the menu is of a button that is gone", file: "work-table.js", from: "own(el, menu, now, root);", to: "", test: "focus stays" },
  { name: "the new button does not say that it is open", file: "work-table.js", from: "set(now, 'aria-expanded', true);", to: "", test: "focus stays" },
  { name: "a button that is off keeps the focus", file: "work-table.js", from: "|| held && at.matches(ACT) && !acts.includes(at)", to: "", test: "focus stays" },
  { name: "the focus in the menu is not of the rows", file: "work-table.js", from: "(act || menuOf(el)?.contains(e.target))", to: "act", test: "focus stays" },
  { name: "a menu that fades out keeps the focus", file: "work-table.js", from: "menu?.contains(at) && !isOpen(menu)", to: "menu?.contains(at) && !isSeen(at)", test: "fades out" },
  { name: "it takes the focus from the page round it", file: "work-table.js", from: "&& (root.nodeType === 9 || !out || out === document.body)", to: "", test: "in a shadow root: a row" },
  { name: "long words stay cut", file: "work-table.js", from: "if (send(el, { whole: on })) set(whole, 'aria-pressed', on);", to: ";", test: "long words" },
  { name: "the app says no and they are shown", file: "work-table.js", from: "if (send(el, { whole: on })) set", to: "send(el, { whole: on }); set", test: "long words" },
  { name: "the state of the button is not said", file: "work-table.js", from: "give(whole, 'aria-pressed', false); ", to: "", test: "long words" },
  { name: "a name is cut", file: "work-table.css", from: ":where(tbody td[data-long]) { max-width: 28ch;", to: ":where(tbody :is(th, td[data-long])) { white-space: nowrap; max-width: 28ch;", test: "long words" },
  { name: "the second column goes", file: "work-table.css", from: "position: sticky; inset-inline-start: var(--held-first);", to: "", test: "two columns" },
  { name: "the second column lies on the first", file: "work-table.js", from: "tell('--held-first', first);", to: "tell('--held-first', 0);", test: "two columns" },
  { name: "the buttons go", file: "work-table.css", from: "position: sticky; inset-inline-end: 0;", to: "", test: "two columns" },
  { name: "two columns on a phone", file: "work-table.js", from: "first + second + end <= box.clientWidth * MOST", to: "true", test: "two columns" },
  { name: "a new width is not heard", file: "work-table.js", from: "sizes.observe(one);", to: "", test: "two columns" },
  { name: "half a head under a column", file: "work-table.js", from: "e.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });", to: ";", test: "two columns" },
  { name: "the room of what stays is forgotten", file: "work-table.js", from: "tell('--held-start', first + (two ? second : 0));", to: "", test: "two columns" },
  { name: "the room of the head is forgotten", file: "work-table.js", from: "tell('--held-top', high);", to: "", test: "two columns" },
  { name: "the rows go to the side with the focus on a button", file: "work-table.css", from: "scroll-margin-inline: var(--held-end, 0px) calc(-1 * var(--held-end, 0px));", to: "", test: "two columns" },
  { name: "the rows go to the side with the focus on the first head", file: "work-table.css", from: "scroll-margin-inline: calc(-1 * var(--held-start, 0px)) var(--held-start, 0px);", to: "", test: "two columns" },
  { name: "from right to left the room is at the wrong side", file: "work-table.css", from: ":where([data-part=\"work-table\"]) :where([data-part=\"table\"]):dir(rtl) { scroll-padding: var(--held-top, 0px) var(--held-start, 0px) 0 var(--held-end, 0px); }", to: "", test: "from right to left" },
  { name: "controlled, and the library writes", file: "work-table.js", from: "strokes(el) { watch(el); },", to: "strokes(el) { watch(el); show(el, el.getRootNode()); },", test: "data-controlled" },
  { name: "controlled, and nothing is measured", file: "work-table.js", from: "strokes(el) { watch(el); },", to: "", test: "data-controlled" },
  { name: "with no menu a button says that it has one", file: "work-table.js", from: "if (menu) give(act", to: "give(act", test: "data-controlled" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', 'lib-work-table', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `9.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
