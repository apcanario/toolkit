#!/usr/bin/env node
// Planted faults in the tag and in search and pick: each must make a test of ui/tests/lib-tag.spec.ts or lib-combobox.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts, "desk".
//   node docs/plans/ar-18/faults-3.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "letters do not make the list shorter", file: "pick-list.js", from: "words.every(word => plainOf(option).includes(word))", to: "true", test: "500 answers: letters make" },
  { name: "the value does not go out", file: "combobox.js", from: "carrierOf(el).value = w.value = value;", to: "w.value = value;", test: "500 answers: letters make" },
  { name: "the Enter that picks sends the form too", file: "combobox.js", from: "if (on || e.repeat) e.preventDefault();", to: "", test: "500 answers: letters make" },
  { name: "the arrows stop at the end", file: "pick-list.js", from: "(now + by + list.length) % list.length", to: "Math.max(0, Math.min(now + by, list.length - 1))", test: "500 answers: letters make" },
  { name: "the marked answer is out of view", file: "pick-list.js", from: "  reveal(el, option);\n}", to: "}", test: "its roles and names" },
  { name: "a screen reader does not hear the marked one", file: "pick-list.js", from: "set(input, 'aria-activedescendant', idOf(option, el.getRootNode()));", to: "", test: "500 answers: letters make" },
  { name: "an old answer is in the way: only the picked one is there", file: "pick-list.js", from: "text === worldOf(el).words ? '' : text", to: "false ? '' : text", test: "its roles and names" },
  { name: "nobody hears which one is picked", file: "pick-list.js", from: "set(option, 'aria-selected', values.has(valueOf(option)))", to: "option", test: "its roles and names" },
  { name: "the picked one is not in view", file: "pick-list.js", from: "if (picked && !picked.hidden) reveal(el, picked);", to: "", test: "its roles and names" },
  { name: "the list has no name", file: "pick-list.js", from: "give(list, 'aria-labelledby', idOf(label, root));", to: "list;", test: "its roles and names" },
  { name: "none found is not said", file: "pick-list.js", from: "hideIt(named(el, 'none'), busy || shown > 0);", to: "", test: "none found: it says so" },
  { name: "words that are no answer go out", file: "pick-list.js", from: "input.setCustomValidity(w.rule); }", to: "}", test: "none found: it says so" },
  { name: "the rule stays after the repair", file: "pick-list.js", from: "input.setCustomValidity(''); w.rule = '';", to: "w.rule = '';", test: "none found: it says so" },
  { name: "nobody hears that it looks", file: "pick-list.js", from: "give(named(el, 'said'), 'role', 'status');", to: "el;", test: "none found: it says so" },
  { name: "the list does not say that it looks", file: "pick-list.js", from: "hideIt(named(el, 'wait'), !busy);", to: "", test: "a slow app: it is asked" },
  { name: "one question for each letter", file: "pick-list.js", from: "  ask(el, REST);", to: "  ask(el);", test: "a slow app: it is asked" },
  { name: "an old question is not taken back", file: "pick-list.js", from: "w.stop?.abort();", to: "", test: "a slow app: it is asked" },
  { name: "the answers of the app are made shorter again", file: "pick-list.js", from: "const all = asks(el) && !busy;", to: "const all = false;", test: "a slow app: it is asked" },
  { name: "a late answer is lost for a person who has left", file: "combobox.js", from: "if (w.owes && !isBusy(el)) {", to: "if (false) {", test: "a slow app that finds none" },
  { name: "wrong is told before anybody knows", file: "combobox.js", from: "if (isBusy(el) && e.target.value && !carrierOf(el).value) worldOf(el).owes = true; else base.on.change(e);", to: "base.on.change(e);", test: "a slow app that finds none" },
  { name: "accents count", file: "pick-list.js", from: ".normalize('NFD').replace(/\\p{M}/gu, '')", to: "", test: "the whole words of one answer" },
  { name: "two answers with the same words: the first is taken", file: "combobox.js", from: "if (same.length === 1) take", to: "if (same.length) take", test: "the whole words of one answer" },
  { name: "Tab does not pick the marked one", file: "combobox.js", from: "{ if (now) take(el, now); } // as", to: "{ } // as", test: "the whole words of one answer" },
  { name: "the old value stays under other words", file: "combobox.js", from: "option: null })) put(el, '');", to: "option: null })) ;", test: "other words take the value away" },
  { name: "one that is off is picked", file: "combobox.js", from: "  if (isOff(option)) return;\n", to: "", test: "other words take the value away" },
  { name: "the app cannot refuse", file: "combobox.js", from: "const go = !same && send(el, { value, words, option });", to: "send(el, { value, words, option }); const go = !same;", test: "other words take the value away" },
  { name: "the focus goes to what the mouse presses", file: "combobox.js", from: ")) e.preventDefault(); },", to: ")) ; },", test: "with the mouse" },
  { name: "a click beside it leaves it open", file: "combobox.js", from: "if (el && !box.contains(e.relatedTarget)) close(el); },", to: "},", test: "with the mouse" },
  { name: "the list is not as wide as its field", file: "combobox.css", from: "width: var(--hang-at, auto);", to: "", test: "its place: as wide" },
  { name: "the box scrolls away under the words", file: "combobox.css", from: "overflow: auto; overscroll-behavior", to: "overscroll-behavior", test: "its place: as wide" },
  { name: "over the field it jumps under it", file: "pick-list.js", from: "w.side = true; set(box, 'data-side', 'over');", to: "", test: "its place: as wide" },
  { name: "closed and opened in one frame, Escape is for nobody", file: "hang.js", from: "if (e.target === box && e.newState === 'closed') stop();", to: "", test: "its roles and names" },
  { name: "a reset keeps the words", file: "combobox.js", from: "if (carrier.value !== w.value) {", to: "if (w.value === undefined) {", test: "a reset brings back" },
  { name: "a field that is off sends its value", file: "pick-list.js", from: "if (carrier.disabled !== input.disabled) carrier.disabled = input.disabled;", to: "", test: "a reset brings back" },
  { name: "a field that is off opens", file: "pick-list.js", from: "if (input.matches(':disabled') || input.readOnly) return false;", to: "", test: "a reset brings back" },
  { name: "a rule of the app is lost", file: "pick-list.js", from: "if (wrong && !input.validity.customError)", to: "if (!wrong) input.setCustomValidity(''); if (wrong && !input.validity.customError)", test: "in the long form: a field" },
  { name: "the form does not hear of a pick", file: "combobox.js", from: "if (go) input.dispatchEvent(new Event('change', { bubbles: true }));", to: "", test: "in the long form: a field" },
  { name: "it writes where the app draws", file: "combobox.js", from: "  if (go) put(el, value, words);", to: "  put(el, value, words);", test: "data-controlled: the app writes" },
  { name: "a held key sends the form", file: "combobox.js", from: "if (on || e.repeat) e.preventDefault();", to: "if (on) e.preventDefault();", test: "a key that is held picks" },
  { name: "the focus comes back to a field that a person has left", file: "pick-list.js", from: "if (isOpen(box)) box.hidePopover(); };", to: "if (isOpen(box)) { box.hidePopover(); inputOf(el).focus(); } };", test: "the whole words of one answer" },
  { name: "a form that is sent wrong takes the error away", file: "form.js", from: "one === named(part, 'input') && ", to: "", test: "in the long form: a field" },
  { name: "a reset leaves the question open", file: "pick-list.js", from: "w.stop?.abort(); w.owes = false; w.asked = undefined; close(el);", to: "", test: "a reset takes the question back" },
  { name: "Enter closes the list before its answers are there", file: "combobox.js", from: "!settle(el) && !isBusy(el)) close(el);", to: "!settle(el)) close(el);", test: "Enter while the answers" },
  { name: "a value goes out whose words nobody sees", file: "combobox.js", from: "if (carrier.value && !option && !input.value) carrier.value = '';", to: "", test: "no value goes out whose words" },
  { name: "ł is no l", file: "pick-list.js", from: ".replace(/[ßøłđıæœ]/g, x => ALIKE[x])", to: "", test: "letters that Unicode" },
  { name: "a tag stays", file: "tag.js", from: "if (go) tag.remove();", to: "", test: "a tag goes by key" },
  { name: "the focus is lost with its tag", file: "tag.js", from: "if (next) return next.focus({ preventScroll: true });", to: "if (next) return;", test: "a tag goes by key" },
  { name: "with no tag left the focus is nowhere", file: "tag.js", from: "list.focus({ preventScroll: true });", to: "", test: "a tag goes by key" },
  { name: "each cross has the same name", file: "tag.js", from: "`${idOf(button, root)} ${idOf(words, root)}`", to: "idOf(button, root)", test: "a tag goes by key" },
  { name: "Backspace does nothing", file: "tag.js", from: "['Delete', 'Backspace']", to: "['Delete']", test: "Backspace takes it away too" },
  { name: "a held key takes all", file: "tag.js", from: "|| e.repeat ", to: "", test: "Backspace takes it away too" },
  { name: "a tag that is off goes", file: "tag.js", from: "if (!button || isOff(button)) return;", to: "", test: "the app can keep a tag" },
  { name: "the app cannot keep it", file: "tag.js", from: "const go = send(", to: "const go = true || send(", test: "the app can keep a tag" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.file.startsWith('tag') ? 'lib-tag' : 'lib-combobox', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `3.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
