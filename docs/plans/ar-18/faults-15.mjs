#!/usr/bin/env node
// Planted faults in the number field and in the switch of a form: each must make a test of ui/tests/lib-number-field.spec.ts or lib-switch-field.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-15.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "a press goes to the wrong side", file: "number-field.js", from: "button.dataset.el === 'more' ? 1 : -1", to: "button.dataset.el === 'more' ? -1 : 1", test: "a press goes one step" },
  { name: "nothing is said after a press", file: "number-field.js", from: "for (const type of ['input', 'change'])", to: "for (const type of [])", test: "a press goes one step" },
  { name: "the form hears no change", file: "number-field.js", from: "['input', 'change']", to: "['input']", test: "a press goes one step" },
  { name: "a page key goes one press", file: "number-field.js", from: "FAR = 10", to: "FAR = 1", test: "by key: the arrows" },
  { name: "the browser counts a second time", file: "number-field.js", from: "      e.preventDefault();\n      go(el, presses);", to: "      go(el, presses);", test: "by key: the arrows" },
  { name: "the buttons are stops of the Tab key", file: "number-field.js", from: "if (button) give(button, 'tabindex', -1);", to: "", test: "one stop of the keyboard" },
  { name: "data-by is not read", file: "number-field.js", from: "Number(input.dataset.by) || step", to: "step", test: "data-by: one press" },
  { name: "both buttons are always on", file: "number-field.js", from: "|| after(input, way) === input.value", to: "", test: "a button that has nowhere to go" },
  { name: "the buttons do not follow what one types", file: "number-field.js", from: "input(e) { const el = partWith(e); if (el) tell(el); },", to: "", test: "a button that has nowhere to go" },
  { name: "any number: the press fails", file: "number-field.js", from: "if (copy.step === 'any') copy.step = '1';", to: "", test: "any number may be right" },
  { name: "a number that is off is changed", file: "number-field.js", from: "!canChange(input) || ", to: "", test: "as the browser's own number" },
  { name: "a wheel changes the number", file: "number-field.js", from: "target.readOnly = true;", to: "", test: "a wheel over the number" },
  { name: "after a wheel the number is read only", file: "number-field.js", from: "setTimeout(() => { target.readOnly = false; });", to: "", test: "a wheel over the number" },
  { name: "a finger brings the keyboard", file: "number-field.js", from: "if (e.pointerType === 'mouse') named", to: "named", test: "with a mouse the focus" },
  { name: "with a mouse the focus is lost", file: "number-field.js", from: "if (e.pointerType === 'mouse') named(el, 'input').focus({ preventScroll: true });", to: "", test: "with a mouse the focus" },
  { name: "a press takes the focus away", file: "number-field.js", from: "if (buttonAt(e, partOf(e, PART))) e.preventDefault();", to: "", test: "with a mouse the focus" },
  { name: "the no of the app is not heard", file: "number-field.js", from: "if (value === input.value || !send(el, { value })) return;", to: "if (value === input.value) return; send(el, { value });", test: "the app says no" },
  { name: "the app draws the state, and the library writes it", file: "number-field.js", from: "input && !isControlled(el)", to: "input", test: "the app says no" },
  { name: "read only is not kept", file: "number-field.js", from: " && !input.readOnly;", to: ";", test: "the app says no" },
  { name: "a key with Ctrl changes the number", file: "number-field.js", from: "e.ctrlKey || ", to: "", test: "the app says no" },
  { name: "a key with Shift changes the number", file: "number-field.js", from: " || e.shiftKey", to: "", test: "the app says no" },
  { name: "the input keeps its own width", file: "number-field.css", from: "flex: 1; min-width: 0; width: 100%;", to: "flex: none;", test: "the number takes the room" },
  { name: "the arrows of the browser stand there too", file: "number-field.css", from: "-webkit-appearance: textfield; appearance: textfield;", to: "", test: "the number takes the room" },
  { name: "it is heard as a checkbox", file: "switch-field.js", from: "if (input) give(input, 'role', 'switch');", to: "", test: "it is heard as a switch" },
  { name: "the hint is not heard", file: "switch-field.js", from: "    base.sync(el, root);\n", to: "", test: "it is heard as a switch" },
  { name: "its error never shows", file: "switch-field.js", from: "  on: base.on,\n", to: "", test: "one that must be on" },
  { name: "in a form the error stays when the rule is gone", file: "form.js", from: ", [data-part=\"switch-field\"]", to: "", test: "in the part form" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.file.startsWith('number-field') ? 'lib-number-field' : 'lib-switch-field', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `15.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
