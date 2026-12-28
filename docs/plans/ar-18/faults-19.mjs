#!/usr/bin/env node
// Planted faults in the value that is edited in its place, and in the upload: each must make a test of ui/tests/lib-edit-in-place.spec.ts or lib-upload.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-19.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "Escape keeps what was typed", file: "edit-in-place.js", from: "  inputOf(el).value = state.value;\n", to: "", test: "Escape gives the old value back" },
  { name: "Escape leaves the error there", file: "edit-in-place.js", from: "  judge(named(el, 'field'), true);\n", to: "", test: "Escape gives the old value back" },
  { name: "Escape closes the dialog too", file: "edit-in-place.js", from: "  e.preventDefault(); e.stopImmediatePropagation();\n", to: "", test: "Escape is for the field" },
  { name: "the box round it hears Escape first", file: "edit-in-place.js", from: "  cancel(el);\n}, true);", to: "  cancel(el);\n});", test: "Escape is for the field" },
  { name: "Escape of an input method throws the words away", file: "edit-in-place.js", from: "e.key === 'Escape' && !e.isComposing", to: "e.key === 'Escape'", test: "words that an input method makes" },
  { name: "Enter of an input method saves", file: "edit-in-place.js", from: "e.defaultPrevented || e.isComposing || e.shiftKey", to: "e.defaultPrevented || e.shiftKey", test: "words that an input method makes" },
  { name: "a key that is held saves at once", file: "edit-in-place.js", from: "if (!e.repeat) save(el);", to: "save(el);", test: "a key that is held" },
  { name: "Enter sends the form round it", file: "edit-in-place.js", from: "      e.preventDefault();\n      if (!e.repeat)", to: "      if (!e.repeat)", test: "in a form Enter saves" },
  { name: "Enter in a textarea saves", file: "edit-in-place.js", from: " || e.target.localName === 'textarea' && !e.ctrlKey && !e.metaKey", to: "", test: "a textarea" },
  { name: "the caret begins at the start of a long text", file: "edit-in-place.js", from: "input.setSelectionRange(input.value.length, input.value.length)", to: "input.setSelectionRange(0, 0)", test: "a textarea" },
  { name: "the words of the field are not picked", file: "edit-in-place.js", from: "input.select();", to: "{}", test: "all by key: the words have a name" },
  { name: "the focus is lost when it closes", file: "edit-in-place.js", from: "  turn(el, false, focus);\n}\nfunction cancel", to: "  turn(el, false, false);\n}\nfunction cancel", test: "all by key: the words have a name" },
  { name: "leaving takes the focus back", file: "edit-in-place.js", from: "root = el.getRootNode(), focus = holds(el), { value }", to: "root = el.getRootNode(), focus = true, { value }", test: "leaving saves" },
  { name: "leaving saves nothing", file: "edit-in-place.js", from: "if (el.isConnected && !el.contains(root.activeElement) && wants.get(el)?.on !== false) save(el);", to: "", test: "leaving saves" },
  { name: "another window saves", file: "edit-in-place.js", from: "if (el.isConnected && !el.contains(root.activeElement) && wants.get(el)?.on !== false) save(el);", to: "if (el.isConnected) save(el);", test: "when the window loses the focus" },
  { name: "a press beside the field leaves it", file: "edit-in-place.js", from: "if (el && open.has(el) && e.target !== inputOf(el)) e.preventDefault();", to: "{}", test: "a press beside the field" },
  { name: "the same value is sent again", file: "edit-in-place.js", from: "  if (value === state.value && !input.validity.badInput) return cancel(el);\n", to: "", test: "leaving saves" },
  { name: "a wrong value is taken", file: "edit-in-place.js", from: "  if (!input.checkValidity()) return;\n", to: "", test: "a wrong value is not taken" },
  { name: "the label opens nothing", file: "edit-in-place.js", from: '[data-el="show"], [data-el="label"], [data-el="save"]', to: '[data-el="show"], [data-el="save"]', test: "the save button, the label" },
  { name: "the field closes before the write is done", file: "edit-in-place.js", from: "if (!detail.until) return end(el, focus);", to: "return end(el, focus);", test: "a write takes its time" },
  { name: "one types on while it is on its way", file: "edit-in-place.js", from: "state.busy = true; input.readOnly = true;", to: "state.busy = true;", test: "a write takes its time" },
  { name: "it is sent two times", file: "edit-in-place.js", from: "  if (!state || state.busy) return;\n  // ", to: "  if (!state) return;\n  // ", test: "a write takes its time" },
  { name: "Escape throws away what is on its way", file: "edit-in-place.js", from: "  if (!state || state.busy) return;\n  const go", to: "  if (!state) return;\n  const go", test: "a write takes its time" },
  { name: "the buttons do not say that they are off", file: "edit-in-place.js", from: "set(button, 'aria-disabled', busy)", to: "set(button, 'aria-disabled', false)", test: "a write takes its time" },
  { name: "Saved stays when it is opened again", file: "edit-in-place.js", from: "  if (!go) return;\n  now(el, '');\n  begin(el);", to: "  if (!go) return;\n  begin(el);", test: "a write takes its time" },
  { name: "a write that gives false is a good one", file: "edit-in-place.js", from: "done(kept !== false)", to: "done(true)", test: "a write that fails: it stays open" },
  { name: "a write that fails says nothing", file: "edit-in-place.js", from: "now(el, refuse(el) ? 'failed' : '')", to: "now(el, '')", test: "a write that fails: it stays open" },
  { name: "the bad end stays while one types", file: "edit-in-place.js", from: "      if (el.dataset.is === 'failed') now(el, '');\n", to: "", test: "a write that fails: it stays open" },
  { name: "after a bad end one cannot type", file: "edit-in-place.js", from: "state.busy = false; input.readOnly = false;", to: "state.busy = false;", test: "a write that fails: it stays open" },
  { name: "the error of the app does not show", file: "edit-in-place.js", from: "if (!go) return void refuse(el);", to: "if (!go) return;", test: "the app says no: to opening" },
  { name: "the error of the app stays while one types", file: "edit-in-place.js", from: "      forgive(el, state);\n      judge", to: "      judge", test: "the app says no: to opening" },
  { name: "the error of the app stays after Escape", file: "edit-in-place.js", from: "  open.delete(el);\n  forgive(el, state);\n", to: "  open.delete(el);\n", test: "the app says no: to opening" },
  { name: "the app cannot keep it closed", file: "edit-in-place.js", from: "  if (!go) return;\n  now(el, '');\n  begin(el);", to: "  now(el, '');\n  begin(el);", test: "the app says no: to opening" },
  { name: "with no value the words are those of a value", file: "edit-in-place.js", from: "value ? words : none, named(el, 'sign')", to: "words, named(el, 'sign')", test: "no value has words of its own" },
  { name: "a sign in the value is read as an order", file: "edit-in-place.js", from: "'{value}', () => value)", to: "'{value}', value)", test: "no value has words of its own" },
  { name: "what is off opens", file: "edit-in-place.js", from: "|| isOff(button) ||", to: "||", test: "off: nothing opens" },
  { name: "open in the markup: nobody knows the old value", file: "edit-in-place.js", from: "else if (!open.has(el)) begin(el);", to: "", test: "off: nothing opens" },
  { name: "the app draws it, and the focus stays behind", file: "edit-in-place.js", from: "if (want?.on === on && want.focus &&", to: "if (false &&", test: "the app draws the state" },
  { name: "drawn again: the focus is lost", file: "edit-in-place.js", from: "again => named(again, 'show')", to: "() => null", test: "an app that draws the part again" },
  { name: "the second pick takes the first one away", file: "upload.js", from: "const all = coming.filter(", to: "if (!quiet) for (const { row } of itemsOf(el)) empty(row); const all = coming.filter(", test: "all by key: pick files" },
  { name: "the form has the last pick alone", file: "upload.js", from: "  input.files = box.files;\n", to: "", test: "all by key: pick files" },
  { name: "a file that failed goes with the form", file: "upload.js", from: "!why && jobOf(row)?.dataset.is !== 'failed'", to: "!why", test: "all by key: pick files" },
  { name: "nobody can try again", file: "upload.js", from: "off = !item || !!item.why || !(is === 'failed' || is === 'work' && item.tried)", to: "off = true", test: "all by key: pick files" },
  { name: "the button goes from under the finger", file: "upload.js", from: "is === 'work' && item.tried", to: "false", test: "all by key: pick files" },
  { name: "it is tried two times at once", file: "upload.js", from: "set(again, 'aria-disabled', is === 'work')", to: "set(again, 'aria-disabled', false)", test: "all by key: pick files" },
  { name: "the focus is lost when it arrives", file: "upload.js", from: "if (focused && off) named(row, 'remove')?.focus({ preventScroll: true });", to: "", test: "all by key: pick files" },
  { name: "the focus is lost when a file goes", file: "upload.js", from: "if (focus) ((next[at]", to: "if (false) ((next[at]", test: "all by key: pick files" },
  { name: "Remove, and nobody says what", file: "upload.js", from: "for (const name of ['remove', 'again'])", to: "for (const name of [])", test: "all by key: pick files" },
  { name: "the line has no name for the ear", file: "upload.js", from: "write(one, name); };", to: "{} };", test: "all by key: pick files" },
  { name: "a wrong type gets in", file: "upload.js", from: "!fits(file, input.accept) ? 'type'", to: "false ? 'type'", test: "a wrong type and a file" },
  { name: "the end of the name is not asked", file: "upload.js", from: "kind.startsWith('.') ? name.toLowerCase().endsWith(kind)", to: "kind.startsWith('.') ? of.endsWith(kind.slice(1))", test: "a wrong type and a file" },
  { name: "a file that is too large gets in", file: "upload.js", from: "file.size > most", to: "file.size > Infinity", test: "a wrong type and a file" },
  { name: "a file of just that size does not", file: "upload.js", from: "file.size > most", to: "file.size >= most", test: "a wrong type and a file" },
  { name: "what did not get in stays for ever", file: "upload.js", from: "of [...old, ...swap]) empty(row);", to: "of swap) empty(row);", test: "a wrong type and a file" },
  { name: "a refused file has a bar", file: "upload.js", from: "!item || !is || !!item.why)", to: "!item || !is)", test: "a wrong type and a file" },
  { name: "nobody hears why", file: "said.js", from: "worlds.delete(el); };", to: "};", test: "what a line says is heard" },
  { name: "the place does not say that a file is over it", file: "upload.js", from: "set(area, 'data-over', '');", to: "", test: "dropped files get in" },
  { name: "it says so for ever", file: "upload.js", from: "if (over.get(root)?.target === e.target) leave(root);", to: "", test: "dropped files get in" },
  { name: "beside the place the browser opens the file", file: "upload.js", from: "if (!isOurs(e, root)) return; e.preventDefault(); e.dataTransfer", to: "if (!isOurs(e, root) || !areaAt(e)) return; e.preventDefault(); e.dataTransfer", test: "dropped files get in" },
  { name: "what is off takes files", file: "upload.js", from: "area && can(inputOf(el)) ? area : null", to: "area", test: "dropped files get in" },
  { name: "what is off can be taken away", file: "upload.js", from: "set(bin, 'aria-disabled', !can(input))", to: "set(bin, 'aria-disabled', false)", test: "dropped files get in" },
  { name: "the app does not hear a drop", file: "upload.js", from: "file !== was[i]))) tell(el);", to: "file !== was[i]))) {}", test: "dropped files get in" },
  { name: "another file input of the page loses its drop", file: "upload.js", from: " && !(e.target.matches?.('input[type=\"file\"]') && !partOf(e, PART))", to: "", test: "another file input" },
  { name: "a folder gets in", file: "upload.js", from: "folder: !!item.webkitGetAsEntry?.()?.isDirectory", to: "folder: false", test: "a folder does not get in" },
  { name: "nobody says that some did not fit", file: "upload.js", from: "...left ? [(full", to: "...false ? [(full", test: "more files than there are rows" },
  { name: "a wrong one takes the place of a right one", file: "upload.js", from: "inside = good.slice(0, Math.min(room,", to: "inside = good.slice(0, Math.min(room - bad.length,", test: "more files than there are rows" },
  { name: "a new file comes over the old ones", file: "upload.js", from: "  row.parentElement.append(row);\n", to: "", test: "more files than there are rows" },
  { name: "the same file two times", file: "upload.js", from: "!keptOf(el).some(one => same(one, file)) &&", to: "", test: "a file that is there already" },
  { name: "one file: both are kept", file: "upload.js", from: "const swap = !input.multiple && good.length ? there : []", to: "const swap = []", test: "one file: a new one" },
  { name: "one file: a wrong one takes the good one away", file: "upload.js", from: "!input.multiple && good.length ? there", to: "!input.multiple ? there", test: "one file: a new one" },
  { name: "the field looks before the library", file: "upload.js", from: "add(el, files.map(file => ({ file })));\n  }, true);", to: "add(el, files.map(file => ({ file })));\n  });", test: "all by key: pick files" },
  { name: "the field does not hear that a file went", file: "upload.js", from: "  if (!item.why) tell(el);\n", to: "", test: "the field hears it" },
  { name: "the app cannot refuse a file", file: "upload.js", from: "{ for (const { row } of inside) empty(row); for (const put", to: "{ for (const put", test: "the app says no: to files" },
  { name: "the app cannot keep a file", file: "upload.js", from: "if (!item || !send(el, { what: 'remove', item })) return false;", to: "if (!item) return false; send(el, { what: 'remove', item });", test: "the app says no: to files" },
  { name: "what comes late is written to the next file", file: "upload.js", from: "held.get(item.row) === item && !!partFor(item)", to: "held.has(item.row) && !!partFor(item)", test: "a listener can say at once" },
  { name: "no known end is a full bar", file: "upload.js", from: "else bar.removeAttribute('value');", to: "else bar.value = bar.max;", test: "a listener can say at once" },
  { name: "more than all of it", file: "upload.js", from: "Math.min(1, Math.max(0, share))", to: "share", test: "a listener can say at once" },
  { name: "the numbers are English everywhere", file: "upload.js", from: "el.closest('[lang]')?.lang || document.documentElement.lang || undefined", to: "'en'", test: "size and percent" },
  { name: "a reset leaves what did not get in", file: "upload.js", from: "if (!isControlled(el)) clear(el);", to: "{}", test: "a reset empties the list" },
  { name: "files of the app have no row", file: "upload.js", from: "if (fresh.length) add(el, fresh.map(file => ({ file })), true); else if", to: "if", test: "a reset empties the list" },
  { name: "files that are there already are hidden", file: "upload.js", from: "if (!row.hidden) { held.set(row,", to: "if (!row.hidden) hide(row, true); if (false) { held.set(row,", test: "files that are there already" },
  { name: "the app draws it, and the library writes a row too", file: "upload.js", from: "  if (isControlled(el)) return void send(el, detail);\n", to: "", test: "the app draws the state: it hears" },
  { name: "a late app: nobody can open it again", file: "edit-in-place.js", from: "if (isControlled(el)) follow(el); })", to: "})", test: "the app draws the state, and late" },
  { name: "a late app gets the value two times", file: "edit-in-place.js", from: " && wants.get(el)?.on !== false", to: "", test: "the app draws the state, and late" },
  { name: "the focus is taken from a person who went on", file: "edit-in-place.js", from: "&& (!at || at === document.body || el.contains(at))) turn(el, on, true);", to: ") turn(el, on, true); else if (!on) turn(el, on, true);", test: "the app draws the state, and late" },
  { name: "a late app: what comes after its no is lost", file: "edit-in-place.js", from: "      wants.delete(el);\n      if (el.dataset", to: "      if (el.dataset", test: "the app draws the state, and late" },
  { name: "a late app that writes new nodes is not followed", file: "edit-in-place.js", from: "childList: true, ", to: "", test: "the app draws the state with new nodes" },
  { name: "what is no number is thrown away", file: "edit-in-place.js", from: " && !input.validity.badInput", to: "", test: "what is no number" },
  { name: "taken out while it is written: it breaks", file: "edit-in-place.js", from: "if (!el.isConnected) {", to: "if (false) {", test: "while a write runs the app takes" },
  { name: "a reset while it is written: the words are old", file: "edit-in-place.js", from: "if (open.get(el)?.busy) inputOf(el).value = open.get(el).sent;", to: "{}", test: "while a write runs" },
  { name: "one pick is heard two times", file: "upload.js", from: " || isControlled(el) && type === 'input'", to: "", test: "the app draws the state: it hears" },
  { name: "the buttons of the app say nothing", file: "upload.js", from: "?? (isControlled(el) ? { file: null, row, why: '' } : null)", to: "", test: "the app draws the state: it hears" },
  { name: "the old file is lost when the app says no", file: "upload.js", from: "for (const put of back) put();", to: "", test: "one file: the app says no" },
  { name: "a wrong file is told as no place", file: "upload.js", from: "...bad.filter(item => !shown.includes(item))", to: "...[].filter(item => !shown.includes(item))", test: "one file: the app says no" },
  { name: "the focus goes with the row", file: "upload.js", from: "if (focus && !items", to: "if (false && !items", test: "one file: the app says no" },
  { name: "the error stays when the file arrives", file: "upload.js", from: "if (keep(el)) judge(named(el, 'field'), false);", to: "keep(el);", test: "the error goes when a file" },
  { name: "a listener that calls sync() loses the old files", file: "upload.js", from: "  // and they are in the input: a listener can call sync() too\n  keep(el);\n", to: "", test: "the error goes when a file" },
  { name: "a row that is gone breaks it", file: "upload.js", from: "=== item && !!partFor(item)", to: "=== item", test: "the error goes when a file" },
  { name: "a reset in a shadow root breaks", file: "upload.js", from: "for (const el of [...all(target, MINE), ...outside(target, MINE)])", to: "for (const el of [...all(e.target, MINE), ...outside(e.target, MINE)])", test: "in a shadow root" },
  { name: "the input is seen", file: "upload.css", from: "opacity: 0; cursor", to: "cursor", test: "the input lies over the whole place" },
  { name: "the input is as large as its button", file: "upload.css", from: "inset: 0; box-sizing: border-box; width: 100%; height: 100%;", to: "", test: "the input lies over the whole place" },
  { name: "the size is turned round", file: "upload.css", from: "{ unicode-bidi: plaintext; }", to: "{ }", test: "from right to left" },
  { name: "the words and the field are not in one row", file: "edit-in-place.css", from: ":where([data-el=\"edit\"]) { display: flex;", to: ":where([data-el=\"edit\"]) { display: block;", test: "the field takes the room" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', /^(upload|said)/.test(f.file) ? 'lib-upload' : 'lib-edit-in-place', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `19.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
