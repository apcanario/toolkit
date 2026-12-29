#!/usr/bin/env node
// Planted faults in undo: each must make a test of ui/tests/lib-undo.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-23/faults-6.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "the oldest step goes back first", file: "undo.js", from: "step = w[way].at(-1);", to: "step = w[way].at(0);", test: "by single presses" },
  { name: "a new step keeps the way forward", file: "undo.js", from: "  w.forward.length = 0;\n", to: "", test: "by single presses" },
  { name: "the old words stay after a new step", file: "undo.js", from: "  cut(el);\n  say(el);\n", to: "  cut(el);\n", test: "by single presses" },
  { name: "a button with no step is not off", file: "undo.js", from: "w.now ? w.now !== way : !next", to: "false", test: "by single presses" },
  { name: "nobody hears which step is next", file: "undo.js", from: "if (next) set(button, 'title', next.words); else", to: "if (!next)", test: "by single presses" },
  { name: "Ctrl Shift Z goes back", file: "undo.js", from: "e.shiftKey ? 'forward' : 'back'", to: "'back'", test: "all by key" },
  { name: "Ctrl Y does nothing", file: "undo.js", from: "key === 'y' && !MAC", to: "key === '?' && !MAC", test: "all by key" },
  { name: "Z alone goes back", file: "undo.js", from: "!e.ctrlKey || e.metaKey", to: "e.metaKey", test: "all by key" },
  { name: "another keyboard has no key", file: "undo.js", from: "{ KeyZ: 'z', KeyY: 'y' }[e.code]", to: "''", test: "all by key" },
  { name: "an input method is disturbed", file: "undo.js", from: " || e.isComposing", to: "", test: "all by key" },
  { name: "an end says nothing", file: "undo.js", from: "if (!step) { say(el, END[way]); return false; }", to: "if (!step) return false;", test: "all by key" },
  { name: "on a Mac it is Ctrl", file: "undo.js", from: "(MAC ? !e.metaKey || e.ctrlKey : !e.ctrlKey || e.metaKey)", to: "(!e.ctrlKey || e.metaKey)", test: "on a Mac" },
  { name: "a field loses its undo", file: "undo.js", from: " || isTyped(path[0])", to: "", test: "in a field the keys" },
  { name: "a free text loses its undo", file: "undo.js", from: "!!one?.isContentEditable || ", to: "", test: "in a field the keys" },
  { name: "a tick is a field too", file: "undo.js", from: "[type=\"checkbox\" i], ", to: "", test: "in a field the keys" },
  { name: "a field that is only read is one where one types", file: "undo.js", from: "input:not([readonly], ", to: "input:not(", test: "in a field the keys" },
  { name: "the browser takes back the typing in a field that was left", file: "undo.js", from: "  e.preventDefault(); // also", to: "  if (worldOf(el)[way].length) e.preventDefault(); // also", test: "in a field the keys" },
  { name: "the same words are not said again", file: "undo.js", from: "line.textContent = same ? '' : text;", to: "line.textContent = text;", test: "what is said" },
  { name: "old words come late", file: "undo.js", from: "  clearTimeout(w.timer);\n  if (!line)", to: "  if (!line)", test: "what is said" },
  { name: "it is no live region", file: "parts/undo.html", from: "<output data-el=\"said\"", to: "<p data-el=\"said\" role=\"note\"", test: "what is said" },
  { name: "no limit", file: "undo.js", from: "back.splice(0, Math.max(0, back.length - (most > 0 ? most : MOST)));", to: "", test: "a limit" },
  { name: "the newest goes and not the oldest", file: "undo.js", from: "back.splice(0, Math.max(0, back.length - (most > 0 ? most : MOST)));", to: "back.splice(most > 0 ? most : MOST);", test: "a limit" },
  { name: "a limit of 0 is taken", file: "undo.js", from: "most > 0 ? most", to: "most >= 0 ? most", test: "a limit" },
  { name: "a second step starts while one waits", file: "undo.js", from: "if (w.now || w.runs) return false;", to: "if (w.runs) return false;", test: "a step that takes time" },
  { name: "a no counts as a yes", file: "undo.js", from: "end(good !== false), ()", to: "end(true), ()", test: "a step that takes time" },
  { name: "a promise that fails is nobody's", file: "undo.js", from: ", () => end(false));", to: ", () => {});", test: "a step that takes time" },
  { name: "the button is not busy", file: "undo.js", from: "if (w.now === way) set(button, 'aria-busy', true); else", to: "", test: "a step that takes time" },
  { name: "a step that went back while the app went on comes again", file: "undo.js", from: "else if (w.since === since) w.forward", to: "else w.forward", test: "a step that takes time" },
  { name: "a step that came again lies over the later one", file: "undo.js", from: "back.splice(back.indexOf(under) + 1, 0, step)", to: "back.push(step)", test: "a step that takes time" },
  { name: "a late answer goes into other work", file: "undo.js", from: "if (w.back !== back) return false;", to: "", test: "a step that takes time" },
  { name: "an error is hidden", file: "undo.js", from: "reportError(error); ", to: "", test: "a step that takes time" },
  { name: "what a step does is a new step", file: "undo.js", from: "  if (w.runs) return;\n", to: "", test: "inside a step" },
  { name: "the app cannot say no", file: "undo.js", from: "if (!send(el, { way, words: step.words })) return false;", to: "send(el, { way, words: step.words });", test: "the app hears it" },
  { name: "a controlled part does it itself", file: "undo.js", from: "if (isControlled(el)) { send(el, { way }); return false; }", to: "", test: "the app hears it" },
  { name: "the tool round the focus does not count", file: "undo.js", from: "return near ?? here", to: "return here", test: "whose key" },
  { name: "a tool hears the whole page", file: "undo.js", from: "here.find(el => !el.dataset.of)", to: "here[0]", test: "whose key" },
  { name: "it goes back behind a dialog", file: "undo.js", from: ".every(box => up(el, box))", to: ".every(() => true)", test: "whose key" },
  { name: "one that nobody sees goes back", file: "undo.js", from: " && isSeen(el)", to: "", test: "whose key" },
  { name: "it hears after stop()", file: "undo.js", from: "!!globalThis[Symbol.for('toolkit.lib.roots')]?.has(root)", to: "true", test: "whose key" },
  { name: "a key that is taken counts two times", file: "undo.js", from: "!way || e.defaultPrevented", to: "!way", test: "took the key itself" },
  { name: "the focus is lost with the step", file: "undo.js", from: "own(el, way)?.focus({ preventScroll: true });", to: "0;", test: "took the key itself" },
  { name: "the page under it jumps", file: "undo.css", from: "min-height: 2.7em;", to: "", test: "axe finds nothing" },
  { name: "a long word goes out", file: "undo.css", from: "flex: 1 1 20em;", to: "flex: 0 0 auto; white-space: nowrap;", test: "axe finds nothing" },
  { name: "dead buttons with no script", file: "undo.css", from: "display: none !important;", to: "", test: "with no script" },
  { name: "one object is one step", file: "undo.js", from: "w.back.push({ words: step.words, back: () => step.back(), forward: () => step.forward() });", to: "w.back.push(step);", test: "one object for more" },
  { name: "the focus is lost with a thing that is hidden", file: "undo.js", from: "!(held.isConnected && isSeen(held))", to: "!held.isConnected", test: "took the key itself" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', 'lib-undo', '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `236.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
