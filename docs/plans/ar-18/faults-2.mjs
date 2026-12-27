#!/usr/bin/env node
// Planted faults in the toolbar and the long form: each must make a test of ui/tests/lib-toolbar.spec.ts or lib-long-form.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts, "desk".
//   node docs/plans/ar-18/faults-2.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  // the two "Done when" of the row
  { name: "what does not fit stays in the row", file: "toolbar.js", from: "if (!isOver(el)) break; put(tool, true); tidy();", to: "break;", test: "what does not fit goes into the menu" },
  { name: "a tool never comes back", file: "toolbar.js", from: "  for (const tool of tools) put(tool, false);\n", to: "", test: "what does not fit goes into the menu" },
  { name: "the focus stays on the button after a wrong form", file: "form.js", from: "if (box && !box.hidden) { box.focus({ preventScroll: true });", to: "if (box && !box.hidden) {", test: "a wrong form sent by key" },
  { name: "a wrong form is sent", file: "form.js", from: "{ e.preventDefault(); e.stopImmediatePropagation(); } },", to: "{ e.preventDefault(); } },", test: "a wrong form sent by key" },
  { name: "the focus goes to the first wrong field", file: "form.js", from: "if (box && !box.hidden) {", to: "if (false) {", test: "a wrong form sent by key" },
  // the toolbar
  { name: "an item in the menu does nothing", file: "toolbar.js", from: "if (!isOff(tool)) tool.click();", to: "", test: "what does not fit goes into the menu" },
  { name: "a tool is in the row and in the menu", file: "toolbar.js", from: "off(item, !isAway(tool))", to: "off(item, false)", test: "what does not fit goes into the menu" },
  { name: "the button of the menu is always there", file: "toolbar.js", from: "put(more, whole);", to: "put(more, false);", test: "what does not fit goes into the menu" },
  { name: "a line stands at the end", file: "toolbar.js", from: "off(one, !stay.has(one));", to: "off(one, false);", test: "what does not fit goes into the menu" },
  { name: "each tool is a stop of the Tab key", file: "toolbar.js", from: "one === to ? 0 : -1", to: "0", test: "one stop of the Tab key" },
  { name: "the arrows stop at the end", file: "toolbar.js", from: "list[(to + n) % n].focus();", to: "list[Math.max(0, Math.min(to, n - 1))].focus();", test: "one stop of the Tab key" },
  { name: "it forgets the last tool", file: "toolbar.js", from: "    focusin: last,\n    click: last,", to: "   ", test: "one stop of the Tab key" },
  { name: "a tool that is off cannot be found", file: "toolbar.js", from: "&& !one.disabled && (", to: "&& !isOff(one) && (", test: "one stop of the Tab key" },
  { name: "no role", file: "toolbar.js", from: "give(el, 'role', 'toolbar');", to: "", test: "its role, its name" },
  { name: "the tick in the menu is an old one", file: "toolbar.js", from: "if (tool.hasAttribute('aria-pressed')) set(", to: "if (false) set(", test: "its role, its name" },
  { name: "an item stays off when its tool is on again", file: "toolbar.js", from: "else item.removeAttribute('aria-disabled');", to: "", test: "its role, its name" },
  { name: "the focus is lost with its tool", file: "toolbar.js", from: "  if (held && ", to: "  if (false && ", test: "the focus stays in the row" },
  { name: "an open menu changes under the hand", file: "toolbar.js", from: "if (changed && isOpen(menu)) hide(menu);", to: "", test: "the focus stays in the row" },
  { name: "from right to left the arrows do not turn", file: "toolbar.js", from: "=== 'rtl' ? -1 : 1", to: "=== 'rtl' ? 1 : 1", test: "from right to left" },
  { name: "a tool with no item goes and is nowhere", file: "toolbar.js", from: "pair.has(one) && there(one)", to: "there(one)", test: "a tool with no item" },
  { name: "an item with no tool cannot be reached", file: "toolbar.js", from: "const always = inMenu", to: "const always = false && inMenu", test: "a tool with no item" },
  { name: "wider words are not seen", file: "toolbar.js", from: "    watch(el);\n", to: "", test: "longer words, a wider letter" },
  { name: "the row pushes the page out", file: "toolbar.css", from: " contain: inline-size;", to: "", test: "longer words, a wider letter" },
  { name: "with no script the tools stand out of the page", file: "toolbar.css", from: "flex-wrap: wrap;", to: "", test: "with no script each tool" },
  { name: "it writes where the app draws", file: "toolbar.js", from: "if (el && !isControlled(el)) stop(el, one);", to: "if (el) stop(el, one);", test: "data-controlled: the app draws" },
  { name: "a tool in the menu is the stop of the row", file: "toolbar.js", from: "to = list.includes(on) ? on : list", to: "to = on ?? list", test: "what does not fit goes into the menu" },
  { name: "a tool with no box is a stop", file: "toolbar.js", from: " && (!shown || one.getClientRects().length > 0)", to: "", test: "hides with a style" },
  { name: "a tool that is off is clicked", file: "toolbar.js", from: "if (!isOff(tool)) tool.click();", to: "tool.click();", test: "goes off while the menu is open" },
  // the form
  { name: "the list has no name", file: "form.js", from: "set(box, 'aria-labelledby', idOf(head, root));", to: "head;", test: "a wrong form sent by key" },
  { name: "each line shows, also of a field that is right", file: "form.js", from: "hide(line, !answers(line, form).some(one => wrong.includes(one)));", to: "hide(line, false);", test: "a wrong form sent by key" },
  { name: "a line leads nowhere", file: "form.js", from: "      go(goal, link.closest(FORM));\n", to: "", test: "a wrong form sent by key" },
  { name: "the fields do not say that they are wrong", file: "form.js", from: "one.checkValidity();", to: "one;", test: "a wrong form sent by key" },
  { name: "a line does not say that it is repaired", file: "form.js", from: "line.toggleAttribute('data-mended', ", to: "void (", test: "a wrong form sent by key" },
  { name: "one column at each width", file: "form.css", from: "max(17em, 40%)", to: "100%", test: "two columns where there is room" },
  { name: "two columns on a phone", file: "form.css", from: "max(17em, 40%)", to: "40%", test: "two columns where there is room" },
  { name: "each radio of a set is one more answer", file: "form.js", from: "(one.type !== 'radio' || !names.has(one.name) && names.add(one.name))", to: "true", test: "a set of radios, a box" },
  { name: "a line does not find what holds the boxes", file: "form.js", from: "one === goal || goal.contains(one)", to: "one === goal", test: "a set of radios, a box" },
  { name: "a draft is stopped too", file: "form.js", from: "!e.submitter?.formNoValidate && ", to: "", test: "a draft goes out" },
  { name: "after a reset the list stays", file: "form.js", from: "if (one) { hide(one, true);", to: "if (one) {", test: "a draft goes out" },
  { name: "the app cannot keep the list", file: "form.js", from: "if (send(form, { valid: !wrong.length, wrong })) {", to: "send(form, { valid: !wrong.length, wrong }); {", test: "the server says no" },
  { name: "the name of the field is out of view", file: "form.js", from: "(part && part !== form && form.contains(part) ? part : goal)", to: "goal", test: "the line brings the name" },
  { name: "a field that is right keeps its error", file: "form.js", from: "send(part, { valid: true })) error.hidden = true;", to: "send(part, { valid: true })) ;", test: "takes away the error" },
  { name: "a field outside the form is not heard", file: "form.js", from: "target.form ?? target.closest?.(FORM)", to: "target.closest?.(FORM)", test: "a field outside the form" },
  { name: "a line leads to the first of a set, and not to the wrong one", file: "form.js", from: "many.find(one => one.validity && !isRight(one)) ?? many[0]", to: "many[0]", test: "a field outside the form" },
  { name: "a reset that the app refuses takes the list away", file: "form.js", from: "!e.defaultPrevented && !isControlled(target)", to: "!isControlled(target)", test: "a field outside the form" },
  { name: "the app draws the list too late for the focus", file: "form.js", from: "if (isControlled(form)) setTimeout(focus); else focus();", to: "focus();", test: "data-controlled: the library stops" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.file.startsWith('toolbar') ? 'lib-toolbar' : 'lib-long-form', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: String(f.n) } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
