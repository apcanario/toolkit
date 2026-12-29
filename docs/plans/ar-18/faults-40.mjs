#!/usr/bin/env node
// Planted faults in a row of pictures: each must make a test of ui/tests/lib-picture-row.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-40.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROW = 'lib-picture-row';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "a sliver counts as in view", in: ROW, file: "picture-row.js", from: "Math.min(.5, ", to: "Math.min(0, ", test: "between two places" },
  { name: "the step is what is in view", in: ROW, file: "picture-row.js", from: "Math.round((named(el, 'list').clientWidth + step - a.width) / step)", to: "to - from + 1", test: "between two places" },
  { name: "hidden items count", in: ROW, file: "picture-row.js", from: "filter(item => !item.hidden)", to: "filter(item => item)", test: "an item that the app hides" },
  { name: "the words of many for one", in: ROW, file: "picture-row.js", from: "(from === to && one) || text", to: "text", test: "how many stand" },
  { name: "the foot is always there", in: ROW, file: "picture-row.js", from: "hideIt(named(el, 'foot'), fits)", to: "hideIt(named(el, 'foot'), false)", test: "all of them fit" },
  { name: "the button back is never off", in: ROW, file: "picture-row.js", from: "['before', from === 0]", to: "['before', false]", test: "the buttons go on" },
  { name: "the button on is never off", in: ROW, file: "picture-row.js", from: "to >= items.length - 1]", to: "false]", test: "the buttons go on" },
  { name: "the line stands still", in: ROW, file: "picture-row.js", from: "from / items.length : 0", to: "0 : 0", test: "a finger or a wheel" },
  { name: "the line is as long as all", in: ROW, file: "picture-row.js", from: "(to - from + 1) / items.length : 1", to: "1 : 1", test: "a finger or a wheel" },
  { name: "the row is a stop beside its links", in: ROW, file: "picture-row.js", from: "!fits && !items.some(stopOf)", to: "!fits", test: "pictures that nobody" },
  { name: "no key reaches plain pictures", in: ROW, file: "picture-row.js", from: "!fits && !items.some(stopOf)", to: "false", test: "pictures that nobody" },
  { name: "the stop stays when all fit", in: ROW, file: "picture-row.js", from: "delete list.dataset.stop; list.removeAttribute('tabindex');", to: "", test: "pictures that nobody" },
  { name: "the row has no name as a stop", in: ROW, file: "picture-row.js", from: "for (const name of ['aria-labelledby', 'aria-label']) if (el.hasAttribute(name)) give(list, name, el.getAttribute(name));", to: "", test: "pictures that nobody" },
  { name: "nothing is said", in: ROW, file: "picture-row.js", from: "told.textContent = wordsOf(el)", to: "void 0", test: "the buttons go on" },
  { name: "a wheel is said", in: ROW, file: "picture-row.js", from: "if (v.tell && told", to: "if (told", test: "a finger or a wheel" },
  { name: "the focus is said too", in: ROW, file: "picture-row.js", from: "&& by !== 'focus' }", to: "}", test: "all by key: Tab" },
  { name: "show() is said", in: ROW, file: "picture-row.js", from: "by !== 'app' && ", to: "", test: "show" },
  { name: "past the end", in: ROW, file: "picture-row.js", from: "Math.min(n, items.length - room)", to: "n", test: "the buttons go on" },
  { name: "before the beginning", in: ROW, file: "picture-row.js", from: "Math.max(0, Math.min(n, items.length - room))", to: "Math.min(n, items.length - room)", test: "the buttons go on" },
  { name: "an event with no move", in: ROW, file: "picture-row.js", from: "if (!item || first === atOf(el)) return el;", to: "if (!item) return el;", test: "pictures that nobody" },
  { name: "the app cannot keep it", in: ROW, file: "picture-row.js", from: "if (!send(el, { at: first + 1, item, by })) return null;", to: "send(el, { at: first + 1, item, by });", test: "can keep it" },
  { name: "the event has the wrong number", in: ROW, file: "picture-row.js", from: "{ at: first + 1, item, by }", to: "{ at: first, item, by }", test: "can keep it" },
  { name: "the old row moves", in: ROW, file: "picture-row.js", from: "el.isConnected ? el : id && root.getElementById(id)", to: "el", test: "draws the row again" },
  { name: "always from the left", in: ROW, file: "picture-row.js", from: "isRtl(list) ? a.right - (b.right - parseFloat(s.paddingRight)) : ", to: "", test: "from right to left" },
  { name: "less motion is not asked for", in: ROW, file: "picture-row.js", from: "'(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'", to: "'(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'smooth'", test: "it glides" },
  { name: "it jumps", in: ROW, file: "picture-row.js", from: "? 'instant' : 'smooth'", to: "? 'instant' : 'instant'", test: "it glides" },
  { name: "the second press counts from where it is", in: ROW, file: "picture-row.js", from: "viewOf(el).goal ?? seen(el).from", to: "seen(el).from", test: "two fast" },
  { name: "show() goes always", in: ROW, file: "picture-row.js", from: "n < 0 || (n >= at && n < at + room) ? el : ", to: "", test: "show" },
  { name: "an item comes to the wrong side", in: ROW, file: "picture-row.js", from: "n < at ? n : n - room + 1", to: "n", test: "all by key: Tab" },
  { name: "another width is not seen", in: ROW, file: "picture-row.js", from: "sizes.observe(list);", to: "", test: "another width" },
  { name: "a scroll is not seen", in: ROW, file: "picture-row.js", from: "draw(el); clearTimeout(v.timer); v.timer", to: "clearTimeout(v.timer); v.timer", test: "between two places" },
  { name: "the buttons go by one", in: ROW, file: "picture-row.js", from: "? room : -room", to: "? 1 : -1", test: "the buttons go on" },
  { name: "back goes on", in: ROW, file: "picture-row.js", from: "? room : -room", to: "? room : room", test: "the buttons go on" },
  { name: "Control with an arrow", in: ROW, file: "picture-row.js", from: "e.ctrlKey || ", to: "", test: "all by key: Tab" },
  { name: "the arrow of a field", in: ROW, file: "picture-row.js", from: "|| e.target.matches('input, select, textarea, [contenteditable]')", to: "", test: "an arrow in a field" },
  { name: "the button loses the focus when the app draws again", in: ROW, file: "picture-row.js", from: "if (focused && now && now !== el) named(now, button.dataset.el)?.focus({ preventScroll: true });", to: "", test: "draws the row again" },
  { name: "between two it is the first", in: ROW, file: "picture-row.js", from: "Math.min(.5, Math.max(...parts) - 1e-6)", to: ".5", test: "one at a time" },
  { name: "an arrow stops at a card with nothing to press", in: ROW, file: "picture-row.js", from: "n += way;", to: "break;", test: "a card with nothing" },
  { name: "arrows the wrong way", in: ROW, file: "picture-row.js", from: "isRtl(list) ? -1 : 1", to: "1", test: "from right to left" },
  { name: "no Home", in: ROW, file: "picture-row.js", from: "Home: 0, ", to: "", test: "all by key: Tab" },
  { name: "no End", in: ROW, file: "picture-row.js", from: "End: items.length - 1", to: "", test: "all by key: Tab" },
  { name: "no arrows on plain pictures", in: ROW, file: "picture-row.js", from: "go(el, to, 'key'); return;", to: "return;", test: "pictures that nobody" },
  { name: "the focus goes where nobody sees it", in: ROW, file: "picture-row.js", from: "if (now) stopOf(itemsOf(now)[n])?.focus", to: "stopOf(goal)?.focus", test: "can keep it" },
  { name: "the focus stays behind", in: ROW, file: "picture-row.js", from: "if (now) stopOf(itemsOf(now)[n])?.focus({ preventScroll: true });", to: "", test: "all by key: Tab" },
  { name: "three in a narrow place", in: ROW, file: "picture-row.css", from: "--view: 2;", to: "--view: 3;", test: "how many stand" },
  { name: "never five", in: ROW, file: "picture-row.css", from: "(min-width: 1100px)", to: "(min-width: 9100px)", test: "how many stand" },
  { name: "the app cannot say how many", in: ROW, file: "picture-row.css", from: "var(--row-view, var(--view))", to: "var(--view)", test: "how many stand" },
  { name: "the gap is not counted", in: ROW, file: "picture-row.css", from: "(100% - (var(--many) - 1) * var(--row-gap, 0px))", to: "(100%)", test: "how many stand" },
  { name: "it stands in from the edge", in: ROW, file: "picture-row.css", from: "margin: -4px;", to: "margin: 0;", test: "how many stand" },
  { name: "items are cut", in: ROW, file: "picture-row.css", from: "scroll-snap-type: x mandatory;", to: "", test: "a finger or a wheel" },
  { name: "two bars", in: ROW, file: "picture-row.css", from: "{ scrollbar-width: none; }", to: "{ }", test: "with no script" },
  { name: "the bar is never there", in: ROW, file: "picture-row.css", from: ":has(> [data-el=\"foot\"]:not([hidden]))", to: "", test: "with no script" },
  { name: "on paper two items", in: ROW, file: "picture-row.css", from: "grid-auto-flow: row; grid-template-columns", to: "grid-template-columns", test: "on paper" },
  { name: "on paper the buttons", in: ROW, file: "picture-row.css", from: "[data-el=\"foot\"]:not([hidden])) { display: none; }", to: "[data-el=\"foot\"]:not([hidden])) { }", test: "on paper" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `40.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
