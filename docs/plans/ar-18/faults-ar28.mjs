#!/usr/bin/env node
// Planted faults in the three components of AR-28 (one-time-code, skip-link, menu-bar): each must make a test of ui/tests/lib-<name>.spec.ts red. The faults of a look stand in ui/each/<name>.json.
//   node docs/plans/ar-18/faults-ar28.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "the focus stays with the link", in: "lib-skip-link", file: "skip.js", from: "goal.focus({ preventScroll: true });", to: "", test: "by key" },
  { name: "the page does not go there", in: "lib-skip-link", file: "skip.js", from: "goal.scrollIntoView({ block: 'start' });", to: "", test: "by key" },
  { name: "the content can take no focus", in: "lib-skip-link", file: "skip.js", from: "give(goal, 'tabindex', -1);", to: "", test: "by key" },
  { name: "a new tab is taken from the browser", in: "lib-skip-link", file: "skip.js", from: "e.ctrlKey ||", to: "", test: "key held" },
  { name: "it is always seen", in: "lib-skip-link", file: "skip-link.css", from: "opacity: 0; clip-path: inset(50%);", to: "", test: "by key" },
  { name: "away it lies over the page", in: "lib-skip-link", file: "skip-link.css", from: "clip-path: inset(50%); pointer-events: none;", to: "", test: "lies over nothing" },
  { name: "it moves the page", in: "lib-skip-link", file: "skip-link.css", from: "position: fixed;", to: "position: static;", test: "takes no room" },
  { name: "a bar that sticks lies over it", in: "lib-skip-link", file: "skip-link.css", from: "z-index: 10;", to: "z-index: 1;", test: "over both" },
  { name: "from right to left it stays at the left", in: "lib-skip-link", file: "skip-link.css", from: "inset-inline-start: 0;", to: "left: 0;", test: "right to left" },
  { name: "each name is a stop", in: "lib-menu-bar", file: "menu-bar.js", from: "set(name, 'tabindex', name === on ? 0 : -1)", to: "0", test: "one stop" },
  { name: "the stop does not go with the focus", in: "lib-menu-bar", file: "menu-bar.js", from: "stop(namesOf(bar), name); }", to: "0; }", test: "one stop" },
  { name: "a new name takes the stop", in: "lib-menu-bar", file: "menu-bar.js", from: "name.getAttribute('tabindex') === '0'", to: "name.tabIndex === 0", test: "app adds" },
  { name: "the menu beside does not open", in: "lib-menu-bar", file: "menu-bar.js", from: "if (menu && !isOff(name)) openMenu(menu, name);", to: "", test: "menu beside" },
  { name: "the menu before stays open", in: "lib-menu-bar", file: "menu-bar.js", from: "  name.focus();\n", to: "", test: "app says no" },
  { name: "a name that is off opens", in: "lib-menu-bar", file: "menu-bar.js", from: "if (menu && !isOff(name))", to: "if (menu)", test: "off" },
  { name: "the arrows do not turn", in: "lib-menu-bar", file: "menu-bar.js", from: "direction === 'rtl'", to: "direction === ''", test: "right to left" },
  { name: "no letter", in: "lib-menu-bar", file: "menu-bar.js", from: "if (own && !to && key.length === 1", to: "if (0 && key.length === 1", test: "one stop" },
  { name: "the mouse opens with none open", in: "lib-menu-bar", file: "menu-bar.js", from: "if (open && open !== name &&", to: "if (open !== name &&", test: "by mouse" },
  { name: "the mouse does not go along", in: "lib-menu-bar", file: "menu-bar.js", from: "if (e.pointerType !== 'mouse'", to: "if (e.pointerType === 'mouse'", test: "by mouse" },
  { name: "no third level", in: "lib-menu-bar", file: "menu.js", from: "&& !inBar(menu)); //", to: "); //", test: "three levels" },
  { name: "a third level in each menu", in: "lib-menu-bar", file: "menu.js", from: "!!parentOf(parentOf(menu)) && !inBar(menu)", to: "0", test: "outside of a bar" },
  { name: "the arrow stays in the menu", in: "lib-menu-bar", file: "menu.js", from: "else if (inBar(menu)) return; } else if", to: "} else if", test: "menu beside" },
  { name: "a name has no room for its words", in: "lib-menu-bar", file: "menu-bar.css", from: "flex-wrap: wrap;", to: "", test: "px" },
  { name: "a letter among digits", in: "lib-one-time-code", file: "one-time-code.js", from: "if (text !== data) { e.preventDefault();", to: "if (0) { e.preventDefault();", test: "typed" },
  { name: "a paste is cut by the browser", in: "lib-one-time-code", file: "one-time-code.js", from: "    paste(e) {\n", to: "    paste(e) { return;\n", test: "paste takes" },
  { name: "a sentence gives all its digits", in: "lib-one-time-code", file: "one-time-code.js", from: "words.length === 1 ? words[0] : text", to: "text", test: "paste takes" },
  { name: "a paste cannot be taken back", in: "lib-one-time-code", file: "one-time-code.js", from: "if (document.execCommand('insertText', false, text)) return;", to: "", test: "paste takes" },
  { name: "a wrong digit has to be taken away first", in: "lib-one-time-code", file: "one-time-code.js", from: "if (from === to && from < value.length)", to: "if (0)", test: "typed over" },
  { name: "a press goes to the end", in: "lib-one-time-code", file: "one-time-code.js", from: "input.setSelectionRange(i, i);", to: "", test: "typed over" },
  { name: "small letters stay", in: "lib-one-time-code", file: "one-time-code.js", from: ".toUpperCase()", to: "", test: "letters and digits" },
  { name: "the app hears it twice", in: "lib-one-time-code", file: "one-time-code.js", from: "else if (whole.get(el) !== value)", to: "else", test: "typed: each" },
  { name: "the words of the server stay", in: "lib-one-time-code", file: "one-time-code.js", from: "error.hidden = true; error.textContent = refused.get(el).words;", to: "", test: "server says no" },
  { name: "the code that was refused goes out again", in: "lib-one-time-code", file: "one-time-code.js", from: "input.setCustomValidity(words);", to: "", test: "server says no" },
  { name: "a reset leaves the cells", in: "lib-one-time-code", file: "one-time-code.js", from: "forget(el); whole.delete(el); draw(el);", to: "", test: "outside of its form" },
  { name: "no script, no field", in: "lib-one-time-code", file: "one-time-code.css", from: "[data-part=\"one-time-code\"][data-drawn] > [data-el=\"input\"]", to: "[data-part=\"one-time-code\"] > [data-el=\"input\"]", test: "no script" },
  { name: "it turns from right to left", in: "lib-one-time-code", file: "one-time-code.css", from: "direction: ltr;", to: "", test: "right to left" },
  { name: "the library draws where the app does", in: "lib-one-time-code", file: "one-time-code.js", from: "if (isControlled(el)) forget(el); else changed", to: "changed", test: "data-controlled" },
  { name: "a link to another page stays here", in: "lib-skip-link", file: "skip.js", from: "if (!id || page &&", to: "if (!id || 0 &&", test: "another page" },
  { name: "a % that stands for itself breaks it", in: "lib-skip-link", file: "skip.js", from: "let goal = root.getElementById(id);", to: "let goal; decodeURIComponent(id);", test: "another page" },
  { name: "a part of a code is pushed in", in: "lib-one-time-code", file: "one-time-code.js", from: "else if (from === to) input.setSelectionRange(from, Math.min(value.length, from + text.length));", to: "", test: "a part of a code" },
  { name: "a code that comes again is not heard", in: "lib-one-time-code", file: "one-time-code.js", from: "if (whole.has(el) && whole.get(el) !== valueOf(el)) whole.delete(el);", to: "", test: "comes again" },
  { name: "another value stays refused", in: "lib-one-time-code", file: "one-time-code.js", from: "if (refused.has(el) && refused.get(el).value !== input.value) forget(el);", to: "", test: "no of the server and" },
  { name: "a reset that was stopped takes the error", in: "lib-one-time-code", file: "one-time-code.js", from: "afterReset(e, () => {", to: "setTimeout(() => {", test: "no of the server and" },
  { name: "what is dragged is cut", in: "lib-one-time-code", file: "one-time-code.js", from: "if (text !== data) {", to: "if (0) {", test: "dragged" },
];

// with no import.meta and no await out here: the tests take this table through require(), and there is none of the two
if (process.argv[1]?.endsWith('faults-ar28.mjs')) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = join(dirname(process.argv[1]), '../../../ui');
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `ar28.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  Promise.all(Array.from({ length: 3 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); })).then(() => {
    console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
    process.exitCode = missed.length ? 1 : 0;
  });
}
