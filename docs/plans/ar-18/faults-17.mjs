#!/usr/bin/env node
// Planted faults in the month, and in the date: each must make a test of ui/tests/lib-month.spec.ts or lib-date.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-17.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MONTH = 'lib-month.spec', DATE = 'lib-date.spec';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "a press on a day that is not free takes it", in: MONTH, file: "month.js", from: "if (!button || isOff(button)) return;", to: "if (!button) return;", test: "a day that is not free" },
  { name: "the days of data-off are not read", in: MONTH, file: "calendar.js", from: "(off.has(day) || off.has(String(weekdayOf(day))))", to: "false", test: "a day that is not free" },
  { name: "a number in data-off is the column", in: MONTH, file: "calendar.js", from: "off.has(String(weekdayOf(day)))", to: "off.has(String(weekdayOf(day) % 7 + 1))", test: "the words and the first day" },
  { name: "one that is not free looks as one out of reach", in: MONTH, file: "calendar.js", from: "range || (closed ? 'taken' : '')", to: "range", test: "a day that is not free" },
  { name: "the picked day does not say so", in: MONTH, file: "calendar.js", from: "is === 'picked' && picked", to: "false", test: "what a screen reader hears" },
  { name: "the grid says that many can be picked", in: MONTH, file: "calendar.js", from: "if (!single) give(", to: "give(", test: "what a screen reader hears" },
  { name: "an arrow goes out of min and max", in: MONTH, file: "month.js", from: "at = calendar.within(day, min, max), month", to: "at = day, month", test: "min and max" },
  { name: "the app does not hear of another month", in: MONTH, file: "month.js", from: "&& !send(el, { month }) && !isControlled(el)) return;", to: "&& false) return;", test: "the app hears of another month" },
  { name: "the form does not hear the day", in: MONTH, file: "month.js", from: "for (const type of ['input', 'change']) (input", to: "for (const type of []) (input", test: "all by key" },
  { name: "the app cannot keep the value", in: MONTH, file: "month.js", from: "send(el, { value: day }) && !isControlled", to: "(send(el, { value: day }), true) && !isControlled", test: "the app says no" },
  { name: "a new value stays out of view", in: MONTH, file: "month.js", from: "|| value !== was.value) view.want", to: "|| false) view.want", test: "the app writes the value" },
  { name: "a reset outside the form is not seen", in: MONTH, file: "month.js", from: "...outside(target, MINE)]", to: "]", test: "the app writes the value" },
  { name: "controlled: the days are empty", in: MONTH, file: "month.js", from: "if (isControlled(part)) show(part);", to: ";", test: "the app says no" },
  { name: "the focus is lost when the app draws again", in: MONTH, file: "month.js", from: "if (held && !held.isConnected && nowhere(root))", to: "if (false)", test: "draws the days again" },
  { name: "a drawing takes the focus from the page", in: MONTH, file: "month.js", from: "if (view.on === day && root.activeElement !== day) view.on = null;", to: "", test: "draws the days again" },
  { name: "a fieldset that goes on leaves the days off", in: MONTH, file: "month.js", from: "    sets(el);\n", to: "", test: "off, with a fieldset" },
  { name: "read only takes a day", in: MONTH, file: "month.js", from: "still: !can(input)", to: "still: false", test: "off, with a fieldset" },
  { name: "a month of five weeks is lower", in: MONTH, file: "month.css", from: ":where([data-part=\"month\"] [data-el=\"days\"] td) { height: var(--day, 44px); }", to: "", test: "each month has the height" },
  { name: "a day that is not free goes out when it is typed", in: DATE, file: "date.js", from: "if (words !== (ours.get(input) ?? '')) input.setCustomValidity(words);", to: "", test: "typed: a day that is not free" },
  { name: "the error of the app goes", in: DATE, file: "date.js", from: "input.validity.customError &&", to: "false &&", test: "an error that the app wrote" },
  { name: "the box stays open with a day", in: DATE, file: "date.js", from: "      if (isOpen(box)) hide(box);\n", to: "", test: "by mouse" },
  { name: "Enter that is held takes a day", in: DATE, file: "date.js", from: "if (e.repeat) e.preventDefault(); else held", to: "held", test: "Enter that is held" },
  { name: "Enter that is held opens the box again", in: DATE, file: "date.js", from: "else if (held && e.key === 'Enter') return e.preventDefault();", to: "", test: "Enter that is held" },
  { name: "the month stays where one looked last", in: DATE, file: "date.js", from: "month.show(days, true);\n      // the browser", to: "month.show(days);\n      // the browser", test: "Escape closes it" },
  { name: "the focus is not on the day", in: DATE, file: "date.js", from: "month.stopOf(days)?.setAttribute('autofocus', '');", to: "", test: "all by key" },
  { name: "the focus goes to the button and not to the field", in: DATE, file: "date.js", from: "input.focus({ preventScroll: true }); }", to: "}", test: "in the field Space" },
  { name: "the calendar of the browser opens beside it", in: DATE, file: "date.js", from: "      e.preventDefault();\n      if (show", to: "      if (false && show", test: "in the field Space" },
  { name: "it opens for a field that is off", in: DATE, file: "date.js", from: "listens(BOX, box => !can(inputOf(partOfBox(box))))", to: "listens(BOX)", test: "off and read only" },
  { name: "it stays open when the field goes off", in: DATE, file: "date.js", from: "if (!on && isOpen(box)) hide(box);", to: "", test: "off and read only" },
  { name: "a reset outside the form leaves the error", in: DATE, file: "date.js", from: "rule(el); if (monthOf(el)) month.show(monthOf(el), true);", to: "", test: "a reset brings" },
  { name: "the focus is lost with the old field", in: DATE, file: "date.js", from: "named(now.closest(MINE), 'opener')?.focus({ preventScroll: true });", to: "0;", test: "draws the whole field again" },
  { name: "the box is no dialog", in: DATE, file: "date.js", from: "    give(box, 'role', 'dialog');\n", to: "", test: "what a screen reader hears" },
  { name: "the box stays when the app draws the days again", in: DATE, file: "date.js", from: "!e.defaultPrevented && pressed.get(e)", to: "!e.defaultPrevented && partOf(e, PART)", test: "draws only the days" },
  { name: "a year of five digits breaks the box", in: DATE, file: "calendar.js", from: "typed.length > LAST.length ? LAST : typed", to: "typed", test: "a year of five digits" },
  { name: "the end of the last month is filled up", in: DATE, file: "calendar.js", from: "i < before || i - before >= end.getUTCDate()", to: "day.slice(0, 7) !== at.slice(0, 7)", test: "a year of five digits" },
  { name: "a moved part says that it is open", in: DATE, file: "date.js", from: "last.up && !isOpen(box)", to: "false", test: "moved in the page" },
  { name: "a copy opens the box of the first one", in: DATE, file: "date.js", from: "box.removeAttribute('id');", to: "0;", test: "a copy of the field" },
  { name: "an old error stays when the field was off", in: DATE, file: "date.js", from: "(input.matches(':disabled') ? !ours.has(input) : input.validationMessage !== ours.get(input))", to: "input.validationMessage !== ours.get(input)", test: "a wrong day, then off" },
  { name: "the focus is lost with the old month", in: MONTH, file: "month.js", from: "if (now && nowhere(root)) {", to: "if (false) {", test: "draws the whole month again" },
  { name: "a reset leaves the month that one looked at", in: MONTH, file: "month.js", from: "[...all(target, MINE), ...outside(target, MINE)]", to: "outside(target, MINE)", test: "a reset goes back" },
  { name: "a min that goes back leaves the picked day out of view", in: MONTH, file: "month.js", from: "calendar.within(view.want, least, most), value", to: "view.want = calendar.within(view.want, least, most), value", test: "a min that hid" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `17.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
