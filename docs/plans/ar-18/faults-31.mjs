#!/usr/bin/env node
// Planted faults in the button group, and in the time field: each must make a test of ui/tests/lib-button-group.spec.ts or lib-time-field.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-31.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const GROUP = 'lib-button-group', TIME = 'lib-time-field';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "a second press on the busy one comes through", in: GROUP, file: "button-group.js", from: "  e.stopImmediatePropagation();\n", to: "", test: "while one is busy the others wait, and no press comes through, in the document" },
  { name: "a busy one sends its form", in: GROUP, file: "button-group.js", from: "  e.preventDefault();\n", to: "", test: "in a form a busy one" },
  { name: "the others look as before", in: GROUP, file: "button-group.js", from: "if (busy && !isBusy(button) && !isOff(button))", to: "if (false)", test: "while one is busy the others wait, and no press comes through, in the document" },
  { name: "they never come on again", in: GROUP, file: "button-group.js", from: "for (const name of [WAITS, 'aria-disabled']) button", to: "for (const name of [WAITS]) button", test: "while one is busy the others wait, and no press comes through, in the document" },
  { name: "one that the app turned off comes on", in: GROUP, file: "button-group.js", from: "&& !isOff(button)) { set", to: ") { set", test: "one that the app turned off" },
  { name: "one that waited and is busy now is still off", in: GROUP, file: "button-group.js", from: "(!busy || isBusy(button))", to: "(!busy)", test: "one that the app turned off" },
  { name: "no room, and they go out of the page", in: GROUP, file: "button-group.js", from: "if (over) el.setAttribute(UNDER, '');", to: "", test: "all are as wide" },
  { name: "once under each other, for ever", in: GROUP, file: "button-group.js", from: "  el.removeAttribute(UNDER);\n", to: "", test: "all are as wide" },
  { name: "it looks at itself and not at its place", in: GROUP, file: "button-group.js", from: "[...placesOf(el), ...", to: "[el, ...", test: "in a line with other things" },
  { name: "a short word gets a small button", in: GROUP, file: "button-group.js", from: " || Math.max(...wide) - Math.min(...wide) > 1", to: "", test: "a longer word" },
  { name: "upright is asked for room", in: GROUP, file: "button-group.css", from: ", [data-upright]) { grid-auto-flow", to: ") { grid-auto-flow", test: "data-upright" },
  { name: "a long word goes out of the page", in: GROUP, file: "button-group.css", from: "white-space: normal; overflow-wrap: anywhere;", to: "", test: "a word that is wider" },
  { name: "the widths are those of the words", in: GROUP, file: "button-group.css", from: "minmax(max-content, 1fr)", to: "max-content", test: "all are as wide" },
  { name: "no role", in: GROUP, file: "button-group.js", from: "give(el, 'role', 'group'); ", to: "", test: "a group that comes later" },
  { name: "one that comes later is not held", in: GROUP, file: "button-group.js", from: "for (const part of within(el, MINE))", to: "for (const part of el.nodeType === 9 || el.host ? within(el, MINE) : [])", test: "a group that comes later" },
  { name: "the arrow down goes one time on", in: TIME, file: "time-field.js", from: "ArrowDown: at + row", to: "ArrowDown: at + 1", test: "the arrows: a time, a line, the ends; there it stops, and a shorter last line gives its last one" },
  { name: "the arrow down goes nowhere from the line over a short one", in: TIME, file: "time-field.js", from: "? list[last] : option", to: "? option : option", test: "the arrows: a time" },
  { name: "at an end the arrow goes round", in: TIME, file: "time-field.js", from: "return list[to] ??", to: "return list[(to + list.length) % list.length] ??", test: "the arrows: a time" },
  { name: "from right to left the arrows stay", in: TIME, file: "time-field.js", from: "=== 'rtl' ? -1 : 1", to: "=== 'rtl' ? 1 : 1", test: "from right to left" },
  { name: "to go there takes the time", in: TIME, file: "time-field.js", from: "if (to) { e.preventDefault(); to.focus(); }", to: "if (to) { e.preventDefault(); to.focus(); to.click(); }", test: "all by key" },
  { name: "one that is off is taken", in: TIME, file: "time-field.js", from: "if (isOff(option) || !can(input)) return;", to: "if (!can(input)) return;", test: "a taken time" },
  { name: "the box offers what the input refuses", in: TIME, file: "time-field.js", from: "const off = !fits(option.value);", to: "const off = false;", test: "a taken time" },
  { name: "one that was out stays off", in: TIME, file: "time-field.js", from: "else if (!off && option.hasAttribute(OUT))", to: "else if (false)", test: "a taken time" },
  { name: "a taken one comes on", in: TIME, file: "time-field.js", from: "else if (!off && option.hasAttribute(OUT))", to: "else if (!off)", test: "a taken time" },
  { name: "the app hears nothing", in: TIME, file: "time-field.js", from: "for (const type of ['input', 'change'])", to: "for (const type of [])", test: "all by key" },
  { name: "the app hears it only as it is typed", in: TIME, file: "time-field.js", from: "for (const type of ['input', 'change'])", to: "for (const type of ['input'])", test: "all by key" },
  { name: "the same time again is a change", in: TIME, file: "time-field.js", from: "does = !same && send", to: "does = send", test: "by mouse and finger" },
  { name: "the app says no and it is taken", in: TIME, file: "time-field.js", from: "  if (!does) return;\n", to: "", test: "the app says no" },
  { name: "the part that was drawn again hears no change", in: TIME, file: "time-field.js", from: "input.isConnected ? input : id && root.getElementById(id)", to: "input", test: "draws the part again" },
  { name: "a held Enter takes a time", in: TIME, file: "time-field.js", from: "if (e.repeat) e.preventDefault(); else held", to: "held", test: "a key that is held" },
  { name: "09:00 is not found by 9", in: TIME, file: "time-field.js", from: ".replace(/^0/, '')", to: "", test: "digits find" },
  { name: "08:30 is not found by 08", in: TIME, file: "time-field.js", from: "state.zero ? one.textContent : ", to: "", test: "digits find" },
  { name: "09:00:00 is another time", in: TIME, file: "time-field.js", from: ".replace(/^(\\d\\d:\\d\\d):00(\\.0+)?$/, '$1')", to: "", test: "step, a night" },
  { name: "a time with no words stays empty", in: TIME, file: "time-field.js", from: "option.textContent = say(option.value);", to: ";", test: "en-US" },
  { name: "the words of the app go", in: TIME, file: "time-field.js", from: "if (!option.textContent.trim() && !", to: "if (!", test: "en-US" },
  { name: "the time of the browser is of its zone", in: TIME, file: "time-field.js", from: ", timeZone: 'UTC'", to: ", timeZone: 'Asia/Tokyo'", test: "de-DE" },
  { name: "the browser opens its own beside it", in: TIME, file: "time-field.js", from: "        // the keys that open the clock of the browser open this one\n        e.preventDefault();\n", to: "", test: "in the input Space" },
  { name: "the focus goes to the button and not back to the input", in: TIME, file: "time-field.js", from: "came.set(el, e.target);", to: ";", test: "in the input Space" },
  { name: "one comes in at the first time", in: TIME, file: "time-field.js", from: "return same ?? earlier.find(option => ", to: "return earlier.find(option => false && ", test: "all by key" },
  { name: "one comes in at the first and not at the last before", in: TIME, file: "time-field.js", from: "value ? list.filter(option => at(option.value) < at(value)) : []", to: "[]", test: "what is typed" },
  { name: "what is typed does not show in the box", in: TIME, file: "time-field.js", from: "{ draw(el); if (!open.has(el))", to: "{ if (!open.has(el))", test: "what is typed" },
  { name: "new times take the focus away", in: TIME, file: "time-field.js", from: "if (state.on && now !== state.at && isOpen(box) && nowhere(root)) now?.focus();", to: "", test: "new times" },
  { name: "new times bring the focus to the first", in: TIME, file: "time-field.js", from: "times.find(option => option.value === state.at?.value) ?? ", to: "", test: "new times" },
  { name: "with no time it opens empty", in: TIME, file: "time-field.js", from: " || !listOf(partOfBox(box)).length", to: "", test: "off or read only" },
  { name: "read only opens", in: TIME, file: "time-field.js", from: "!input.matches(':disabled') && !input.readOnly", to: "!input.matches(':disabled')", test: "off or read only" },
  { name: "a reset does not reach one outside its form", in: TIME, file: "time-field.js", from: "for (const el of outside(target, MINE))", to: "for (const el of [])", test: "outside its form" },
  { name: "in a low window the time is out of sight", in: TIME, file: "time-field.js", from: "if (at && box.contains(at)) at.scrollIntoView({ block: 'nearest' });", to: "if (at && box.contains(at)) box.scrollTop = 0;", test: "lines of four" },
  { name: "always four in a line", in: TIME, file: "time-field.css", from: "var(--times, 4)", to: "4", test: "lines of four" },
  { name: "the list has no name", in: TIME, file: "time-field.js", from: "give(list, 'aria-labelledby', idOf(label, root));", to: "0;", test: "axe finds nothing" },
  { name: "only the nearest place is watched", in: GROUP, file: "button-group.js", from: "[...placesOf(el), ...", to: "[placesOf(el)[0], ...", test: "as wide as the group" },
  { name: "a hidden button counts", in: GROUP, file: "button-group.js", from: ".filter(button => button.getClientRects().length)", to: "", test: "a button that is hidden" },
  { name: "the page scrolls when it looks again", in: GROUP, file: "button-group.js", from: "  if (was) el.style.minHeight = `${el.offsetHeight}px`;\n", to: "", test: "to look again moves" },
  { name: "a held Enter goes on after the time was taken", in: TIME, file: "time-field.js", from: "else if (held && e.key === 'Enter') return e.preventDefault();", to: "", test: "Enter that is held after" },
  { name: "a night is a day", in: TIME, file: "time-field.js", from: "min > max && time < min ? 1 : 0", to: "false ? 1 : 0", test: "in a night" },
  { name: "moved, and it still says open", in: TIME, file: "time-field.js", from: "last.box !== box || last.up && !isOpen(box)", to: "last.box !== box", test: "drawn again or moved" },
  { name: "a new box, and the button opens nothing", in: TIME, file: "time-field.js", from: "if (!root.getElementById(button.getAttribute('popovertarget'))) set(", to: "give(", test: "drawn again or moved" },
  { name: "a fieldset goes off, and the box stays", in: TIME, file: "time-field.js", from: "all(set, MINE).forEach(shut)", to: "0", test: "a fieldset that goes off" },
  { name: "drawn again, and the focus is nowhere", in: TIME, file: "time-field.js", from: "  if (nowhere(root) && now())", to: "  if (false)", test: "draws the part again" },
  { name: "opened again at once, and the focus goes back to the way of before", in: TIME, file: "time-field.js", from: "open.set(el, state);\n      came.delete(el);", to: "open.set(el, state);", test: "goes fast" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `31.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
