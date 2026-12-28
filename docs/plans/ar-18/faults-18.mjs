#!/usr/bin/env node
// Planted faults in the first and the last day, and in the slider with two ends: each must make a test of ui/tests/lib-date-range.spec.ts or lib-range-slider.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-18.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "the week begins on Monday, whatever the app says", file: "calendar.js", from: "+heads(table)[0]?.dataset.day || 1", to: "1", test: "the first day of the week" },
  { name: "31 January and one month is 3 March", file: "calendar.js", from: "Math.min(number, last.getUTCDate())", to: "number", test: "the keys of the days" },
  { name: "the year of the other keys is a month", file: "calendar.js", from: "e.shiftKey ? 12 : 1", to: "1", test: "the keys of the days" },
  { name: "the arrows do not turn", file: "calendar.js", from: "=== 'rtl' ? -1 : 1", to: "=== 'rtl' ? 1 : 1", test: "from right to left" },
  { name: "today is that of another time zone", file: "calendar.js", from: "now.getFullYear(), now.getMonth(), now.getDate()", to: "now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1", test: "the first day alone" },
  { name: "a day has no name but its number", file: "calendar.js", from: "set(button, 'aria-label', marks.reduce((date, mark) => fill(mark, { date }), words));", to: "", test: "the first day of the week" },
  { name: "the last day is not named", file: "calendar.js", from: "is === 'to' && two", to: "false", test: "the first day of the week" },
  { name: "what is picked is not told", file: "calendar.js", from: "if (cell) set(cell, 'aria-selected', !!is);", to: "", test: "by mouse: two presses" },
  { name: "a day out of min and max can be pressed", file: "calendar.js", from: "set(button, 'aria-disabled', day !== within(day, least, most));", to: "set(button, 'aria-disabled', false);", test: "min and max" },
  { name: "every day is a stop of the Tab key", file: "calendar.js", from: "day === at ? 0 : -1", to: "0", test: "one stop for the days" },
  { name: "a wrong pair goes out", file: "date-range.js", from: "if (words !== (to.validity.customError ? mine : '')) to.setCustomValidity(words);", to: "", test: "a last day before the first" },
  { name: "the error of the app is taken away", file: "date-range.js", from: "  if (to.validity.customError && to.validationMessage !== mine) return;\n", to: "", test: "a last day before the first" },
  { name: "a first day that changes says nothing", file: "date-range.js", from: "judge(named(el, 'to'), late);", to: "{}", test: "a last day before the first" },
  { name: "an empty last day is wrong at once", file: "date-range.js", from: "=== 'from' && inputOf(el, 'to')?.value)", to: "=== 'from')", test: "the first day alone" },
  { name: "the first press changes the fields", file: "date-range.js", from: "if (!state.first) { state.first = day;", to: "if (!state.first) { state.first = day; both(el).from.value = day;", test: "Escape closes it" },
  { name: "the two days must be picked in order", file: "date-range.js", from: "[state.first, day].sort(), two", to: "[state.first, day], two", test: "by mouse: two presses" },
  { name: "the app hears of one while the other is old", file: "date-range.js", from: "  for (const [input, value] of changed) input.value = value;\n", to: "", test: "all by key: open" },
  { name: "the no of the app is not heard", file: "date-range.js", from: "if (!does || !free(el)) return;", to: "if (!free(el)) return;", test: "the app says no" },
  { name: "the box stays open", file: "date-range.js", from: "  hide(named(el, 'box'));\n", to: "", test: "all by key: open" },
  { name: "the words do not change", file: "date-range.js", from: "if (words && words.hidden === now) words.hidden = !now;", to: "", test: "all by key: open" },
  { name: "the focus stays at the button", file: "date-range.js", from: "?.setAttribute('autofocus', '')", to: "", test: "all by key: open" },
  { name: "the focus is lost when a key leads on", file: "date-range.js", from: "go(el, day); focus(el);", to: "go(el, day);", test: "the keys of the days" },
  { name: "a key goes out of min and max", file: "date-range.js", from: "at: calendar.within(day, least, most), over: null }); draw(el); };", to: "at: day, over: null }); draw(el); };", test: "min and max" },
  { name: "the days up to the mouse do not show", file: "date-range.js", from: "state.over = day; draw(el);", to: "", test: "by mouse: two presses" },
  { name: "the browser opens its calendar too", file: "date-range.js", from: "        e.preventDefault();\n        if (show(", to: "        if (show(", test: "in a field Space" },
  { name: "read only fields can be changed", file: "date-range.js", from: "&& !input.readOnly;", to: ";", test: "off and read only" },
  { name: "a fieldset that goes on leaves the button off", file: "date-range.js", from: "input => input.disabled || input.readOnly", to: "input => !can(input)", test: "off and read only" },
  { name: "outside its form the error stays", file: "date-range.js", from: "forEach(order)); },", to: "forEach(() => {})); },", test: "outside its form" },
  { name: "the opener does not say that it is open", file: "date-range.js", from: "set(button, 'aria-expanded', open.has(el));", to: "set(button, 'aria-expanded', false);", test: "one stop for the days" },
  { name: "there are two signs of a calendar", file: "date-range.css", from: "::-webkit-calendar-picker-indicator { display: none; }", to: "::-webkit-calendar-picker-indicator { }", test: "the two fields share" },
  { name: "a short month is lower", file: "date-range.css", from: "display: block !important; visibility: hidden;", to: "", test: "each month has its days" },
  { name: "a finger that trembles takes the thumb that cannot go", file: "range-slider.js", from: "begin(drag, low); else return;", to: "begin(drag, low); else begin(drag, low);", test: "a finger that trembles first" },
  { name: "a press on both gives no focus", file: "range-slider.js", from: "if (keep) named(el, share", to: "if (false) named(el, share", test: "a finger that trembles first" },
  { name: "a change is told where nothing changed", file: "range-slider.js", from: "!moved.delete(e.target)", to: "false", test: "by key: two stops" },
  { name: "an app that draws again gets the old last day", file: "date-range.js", from: "    if (type === 'input' && now !== input) now.value = value;\n", to: "", test: "an app that draws the part again" },
  { name: "a day that the app corrected is written over", file: "date-range.js", from: "if (type === 'input' && now !== input)", to: "if (now.value !== value)", test: "a day that the app corrects" },
  { name: "the days are drawn again and the focus is lost", file: "date-range.js", from: "root.activeElement === document.body)) focus(el);", to: "root.activeElement === document.body)) {}", test: "an app that draws the days again" },
  { name: "the focus does not go back to the field", file: "date-range.js", from: "came.set(el, e.target)", to: "{}", test: "in a field Space" },
  { name: "more than one day is picked, and nobody says that this can be", file: "calendar.js", from: "  give(table, 'aria-multiselectable', true);\n", to: "", test: "by mouse: two presses" },
  { name: "the calendar does not hang at its button from right to left", file: "hang.css", from: ":is([data-part=\"help-button\"], [data-part=\"date-range\"]) [data-el=\"box\"]", to: "[data-part=\"help-button\"] [data-el=\"box\"]", test: "the calendar hangs at its button" },
  { name: "the two cross", file: "range-slider.js", from: "if (by && past(input, by)) input.value = by.value;", to: "", test: "by key: two stops" },
  { name: "the app hears that they crossed", file: "range-slider.js", from: "}, true); };", to: "}); };", test: "by key: two stops" },
  { name: "a move that was stopped is told", file: "range-slider.js", from: "if (last.get(e.target) === e.target.value) e.stopImmediatePropagation(); else {", to: "{", test: "by key: two stops" },
  { name: "the thumb is \"from\" and not \"Price from\"", file: "range-slider.js", from: "[head, label].filter(Boolean)", to: "[label]", test: "each thumb has a name" },
  { name: "the words are not heard", file: "range-slider.js", from: "if (words) set(input, 'aria-valuetext', words); else input.removeAttribute('aria-valuetext');", to: "", test: "each thumb has a name" },
  { name: "the finger takes the lower one always", file: "range-slider.js", from: "Math.abs(x - low) <= Math.abs(x - high) ? two[0] : two[1]", to: "two[0]", test: "by mouse: a press" },
  { name: "on one place the higher one never goes", file: "range-slider.js", from: "if (would(high) > +high.value) begin(drag, high); else if", to: "if", test: "both on one place, also" },
  { name: "on one place the side of the finger is not asked", file: "range-slider.js", from: "(x > low) !== way.back ? two[1] : two[0]", to: "two[0]", test: "both on one place" },
  { name: "a press on a thumb moves it", file: "range-slider.js", from: "if (Math.abs(off) <= way.wide / 2) drag.off = off; else if", to: "if", test: "a thumb is held" },
  { name: "the thumb jumps to the finger", file: "range-slider.js", from: "move(drag.el, drag.input, e.clientX - drag.off)", to: "move(drag.el, drag.input, e.clientX)", test: "a thumb is held" },
  { name: "from right to left the finger is on the other side", file: "range-slider.js", from: "1 - at : at) * (max - min)", to: "at : at) * (max - min)", test: "from right to left" },
  { name: "a scroll of the page moves the thumb", file: "range-slider.js", from: "else if (e.pointerType === 'touch') drag.jump = true; else move", to: "else move", test: "a touch that becomes" },
  { name: "after a scroll the value stays wrong", file: "range-slider.js", from: "if (!keep) tell(el, input, was); else if", to: "if", test: "a touch that becomes" },
  { name: "the end of a drag is not told", file: "range-slider.js", from: "if (input.value !== was) input.dispatchEvent(new Event('change', { bubbles: true }));", to: "", test: "by mouse: a press" },
  { name: "what is off can be dragged", file: "range-slider.js", from: "const can = input => input && !input.matches(':disabled');", to: "const can = input => input;", test: "off: no finger" },
  { name: "outside its form the words stay", file: "range-slider.js", from: "forEach(el => line(el, el.getRootNode()))", to: "forEach(() => {})", test: "a reset brings" },
  { name: "the app draws the state, and the two cross", file: "range-slider.js", from: "listen(part); if (isControlled(part))", to: "if (!isControlled(part)) listen(part); if (isControlled(part))", test: "the app draws the state" },
  { name: "the held thumb is not told", file: "range-slider.js", from: "set(drag.el, 'data-held', input.dataset.el);", to: "", test: "--low and --high" },
  { name: "the page cannot scroll under a finger", file: "range-slider.css", from: "touch-action: pan-y;", to: "touch-action: none;", test: "a touch that becomes" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', /^range/.test(f.file) ? 'lib-range-slider' : 'lib-date-range', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `18.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
