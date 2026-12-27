#!/usr/bin/env node
// Planted faults in pick many and in the bar at the top: each must make a test of ui/tests/lib-multiselect.spec.ts or lib-top-bar.spec.ts red. What pick many shares with search and pick (pick-list.js) has its faults in faults-3.mjs. The faults of a look stand in ui/tests/front-check.spec.ts, "desk".
//   node docs/plans/ar-18/faults-4.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "a pick closes the list", file: "multiselect.js", from: "  put(el, values);\n", to: "  put(el, values); close(el);\n", test: "500 answers: some" },
  { name: "the second one takes the place of the first", file: "multiselect.js", from: "on ? [...had, value]", to: "on ? [value]", test: "500 answers: some" },
  { name: "a second Enter does not take it away", file: "multiselect.js", from: "on = !had.includes(value)", to: "on = true", test: "500 answers: some" },
  { name: "the values go out in one entry", file: "multiselect.js", from: "for (const one of [...had.slice(0, at), ...valuesOf(el), ...had.slice(at + 1)]) e.formData.append(name, one);", to: "for (const one of had) e.formData.append(name, one);", test: "500 answers: some" },
  { name: "the next letters stand behind the old ones", file: "multiselect.js", from: "        if (on) anew(el);\n", to: "", test: "500 answers: some" },
  { name: "the Enter that picks sends the form too", file: "multiselect.js", from: "if (on || e.repeat) e.preventDefault();", to: "", test: "500 answers: some" },
  { name: "nobody hears how many", file: "multiselect.js", from: "    if (ids) set(input, 'aria-describedby', ids); else input.removeAttribute('aria-describedby');", to: "", test: "its roles and names" },
  { name: "nobody sees how many", file: "multiselect.js", from: "    hideIt(count, !values.length);", to: "", test: "its roles and names" },
  { name: "the number stays the old one", file: "multiselect.js", from: "write(count, el.dataset.text.replaceAll('{count}', values.length))", to: "0", test: "its roles and names" },
  { name: "nobody sees which ones", file: "multiselect.js", from: "if (names.textContent !== text) names.textContent = text;", to: "", test: "its roles and names" },
  { name: "a screen reader hears a list with one", file: "multiselect.js", from: "give(listOf(el), 'aria-multiselectable', true);", to: "", test: "its roles and names" },
  { name: "the need is not told", file: "multiselect.js", from: "set(input, 'aria-required', true);", to: "", test: "its roles and names" },
  { name: "Delete does nothing", file: "multiselect.js", from: "!input.readOnly) takeNone(el);", to: "!input.readOnly) ;", test: "its roles and names" },
  { name: "words that found nothing are no error", file: "multiselect.js", from: " || value !== '' && value !== worldOf(el).used);", to: ");", test: "the whole words of one answer" },
  { name: "the words stay after the work is done", file: "multiselect.js", from: "input.value = w.used = ''; ", to: "", test: "none found: it says so" },
  { name: "a late answer is lost for a person who has left", file: "multiselect.js", from: "if (w.owes && !isBusy(el)) {", to: "if (false) {", test: "a slow app whose answer" },
  { name: "wrong is told before anybody knows", file: "multiselect.js", from: "{ w.owes = true; return; }", to: "{ w.owes = true; }", test: "a slow app whose answer" },
  { name: "the words of one that is no longer in the list are lost", file: "multiselect.js", from: "known.set(valueOf(option), { words: wordsOf(option), off: isOff(option) });", to: ";", test: "a slow app: the list says" },
  { name: "the button takes those that nobody sees", file: "multiselect.js", from: "!option.hidden && !isOff(option)", to: "!isOff(option)", test: "the buttons: all" },
  { name: "the button takes one that is off", file: "multiselect.js", from: "!option.hidden && !isOff(option)", to: "!option.hidden", test: "the buttons: all" },
  { name: "the button for all forgets the first ones", file: "multiselect.js", from: "[...valuesOf(el), ...more]", to: "more", test: "the buttons: all" },
  { name: "the buttons do not say that there is nothing to do", file: "multiselect.js", from: "if (button) set(button, 'aria-disabled', no);", to: "", test: "the buttons: all" },
  { name: "a step to the buttons closes the list", file: "multiselect.js", from: "one === inputOf(el) || boxOf(el).contains(one)", to: "one === inputOf(el)", test: "the buttons: all" },
  { name: "an error comes while a person picks", file: "multiselect.js", from: "if (el) base.on.input(e); },", to: "if (el) base.on.change(e); },", test: "the buttons: all" },
  { name: "nobody hears that something must be picked", file: "multiselect.js", from: "base.on.change({ target: input });\n}", to: "}", test: "the buttons: all" },
  { name: "a form with nothing picked goes out", file: "multiselect.js", from: "inputOf(el).getAttribute('aria-required') === 'true' && !valuesOf(el).length || ", to: "", test: "the buttons: all" },
  { name: "the whole words take it away again", file: "multiselect.js", from: "if (valuesOf(el).includes(valueOf(same[0]))) {", to: "if (false) {", test: "the whole words of one answer" },
  { name: "what was taken away comes back by its words", file: "multiselect.js", from: "input.value !== worldOf(el).used ? optionsOf", to: "true ? optionsOf", test: "the whole words of one answer" },
  { name: "two answers with the same words: the first is taken", file: "multiselect.js", from: "if (same.length !== 1) return false;", to: "if (!same.length) return false;", test: "the whole words of one answer" },
  { name: "the focus goes to what the mouse presses", file: "multiselect.js", from: ")) e.preventDefault(); },", to: ")) ; },", test: "with the mouse" },
  { name: "a click beside it leaves it open", file: "multiselect.js", from: "{ close(el); leave(el); }", to: "{ leave(el); }", test: "with the mouse" },
  { name: "one that is off is taken away", file: "multiselect.js", from: "  if (isOff(option)) return;\n", to: "", test: "one that is off stays" },
  { name: "the app cannot refuse", file: "multiselect.js", from: "if (!send(el, { values, ...detail })) return;", to: "send(el, { values, ...detail });", test: "one that is off stays" },
  { name: "a value that nobody sees goes out", file: "multiselect.js", from: ".filter(value => there.has(value) || known.has(value))", to: "", test: "a reset brings the first" },
  { name: "one value two times", file: "multiselect.js", from: "[...new Set(valuesOf(el))]", to: "valuesOf(el)", test: "a reset brings the first" },
  { name: "another field with the same name is lost", file: "multiselect.js", from: ", ...had.slice(at + 1)]", to: "]", test: "two of them with one name" },
  { name: "the form does not hear of a pick", file: "multiselect.js", from: "inputOf(el).dispatchEvent(new Event('change', { bubbles: true }));", to: "", test: "in the long form: nothing" },
  { name: "a held key picks again and again", file: "multiselect.js", from: "if (e.repeat) return;", to: "", test: "a key that is held" },
  { name: "a held Delete takes all", file: "multiselect.js", from: "!e.repeat && ", to: "", test: "a key that is held" },
  { name: "Delete with an open list takes all", file: "multiselect.js", from: "key === 'Delete' && !on &&", to: "key === 'Delete' &&", test: "a key that is held" },
  { name: "it writes the rule where the app draws", file: "multiselect.js", from: "if (!isControlled(el)) rule(", to: "rule(", test: "data-controlled: the app" },
  { name: "the list is not as wide as its field", file: "multiselect.css", from: "width: var(--hang-at, auto);", to: "", test: "its place: as wide" },
  { name: "the buttons scroll away with the list", file: "multiselect.css", from: "overflow: auto; overscroll-behavior", to: "overscroll-behavior", test: "its place: as wide" },
  { name: "nothing folds", file: "top-bar.js", from: "if (!isOver(el)) break; ", to: "break; ", test: "right at 1440" },
  { name: "all of it folds at once", file: "top-bar.js", from: "if (!isOver(el)) break; ", to: "", test: "right at 1440" },
  { name: "the pages fold before the search", file: "top-bar.js", from: "list.toReversed()", to: "list", test: "right at 1440" },
  { name: "the button does not say the page", file: "top-bar.js", from: "if (now.textContent !== words) now.textContent = words;", to: "", test: "right at 1440" },
  { name: "the button does not say that its box is closed", file: "top-bar.js", from: "    set(button, 'aria-expanded', box.hasAttribute('popover') && isOpen(box));\n", to: "", test: "right at 1440" },
  { name: "nobody looks when the width changes", file: "top-bar.js", from: "if (one?.isConnected) fit(one);", to: "", test: "right at 1440" },
  { name: "the link moves no focus", file: "top-bar.js", from: "  goal.focus({ preventScroll: true });", to: "", test: "the first stop" },
  { name: "the link does not bring the page there", file: "top-bar.js", from: "  goal.scrollIntoView({ block: 'start' });", to: "", test: "the first stop" },
  { name: "a search opens and one cannot type", file: "top-bar.js", from: "if (field) field.focus({ preventScroll: true });", to: "", test: "by key: a box opens" },
  { name: "a link leaves the box open", file: "top-bar.js", from: "e.target.closest('a[href]')) hide(box);", to: "false) hide(box);", test: "by key: a box opens" },
  { name: "the focus is lost when it folds", file: "top-bar.js", from: "  if (held) {", to: "  if (false) {", test: "when it folds" },
  { name: "the focus goes to the first page and not to the current one", file: "top-bar.js", from: "box.querySelector(NOW) ?? ", to: "", test: "when it folds" },
  { name: "a tool that changes closes the box", file: "top-bar.js", from: "widths.get(el) === wide) return;", to: "false) return;", test: "when it folds" },
  { name: "a new current page is not heard", file: "top-bar.js", from: "marks.observe(el,", to: "0 && marks.observe(el,", test: "an app that draws" },
  { name: "aria-current=\"false\" is the current page", file: "top-bar.js", from: ":not([aria-current=\"false\"])", to: "", test: "an app that draws" },
  { name: "a fold with no button goes", file: "top-bar.js", from: "return button ? [[fold, button]] : [];", to: "return [[fold, button ?? el]];", test: "a fold with no button" },
  { name: "it folds where the app draws", file: "top-bar.js", from: "if (isControlled(el) || !el", to: "if (!el", test: "a fold with no button" },
  { name: "the link to the content is always seen", file: "top-bar.css", from: "[data-el=\"skip\"]:not(:focus, :active) {", to: "[data-el=\"skip\"].none {", test: "the first stop" },
  { name: "the bar goes away with the page", file: "top-bar.css", from: "position: sticky;", to: "position: relative;", test: "the first stop" },
  { name: "what has the focus is under the bar", file: "top-bar.css", from: "scroll-padding-top: var(--top-bar-high, 4.5em);", to: "", test: "what has the focus on the page" },
  { name: "the button of what has room is there", file: "top-bar.css", from: "[data-part=\"top-bar\"] [data-away], ", to: "", test: "right at 1440" },
  { name: "a long name of a page stands out", file: "top-bar.css", from: "flex: 0 1 auto;", to: "flex: none;", test: "no room for all of it" },
  { name: "the bar takes the width of what is in it", file: "top-bar.css", from: "contain: inline-size;", to: "", test: "no room for all of it" },
  { name: "with no script the pages stand out", file: "top-bar.css", from: " { flex-wrap: wrap; }", to: " { }", test: "with no script all of it" },
  { name: "the button takes away one that is off", file: "multiselect.js", from: "change(el, held, {", to: "change(el, [], {", test: "one that is off stays" },
  { name: "the button for none has work when all are off", file: "multiselect.js", from: "values.length === heldOf(el).length", to: "!values.length", test: "one that is off stays" },
  { name: "with the mouse the next letters stand behind the old ones", file: "multiselect.js", from: "input.focus({ preventScroll: true }); anew(el); }", to: "input.focus({ preventScroll: true }); }", test: "with the mouse" },
  { name: "the list that scrolls is a stop", file: "pick-list.js", from: "give(list, 'tabindex', -1);", to: "", test: "500 answers: Tab goes" },
  { name: "a router leaves the box open", file: "top-bar.js", from: "if (box && !e.ctrlKey", to: "if (box && !e.defaultPrevented && !e.ctrlKey", test: "by key: a box opens" },
  { name: "one that is off is forgotten when the list has others", file: "multiselect.js", from: "?? knownOf(el).get(value)?.off", to: "", test: "a slow app: a picked answer" },
  { name: "after the button for all the next letters stand behind the old ones", file: "multiselect.js", from: "activeElement === input) anew(el);", to: "activeElement === input) ;", test: "with the mouse" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.file.startsWith('top-bar') ? 'lib-top-bar' : 'lib-multiselect', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `4.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
