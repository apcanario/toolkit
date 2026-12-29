#!/usr/bin/env node
// Planted faults in any colour, and in the stars: each must make a test of ui/tests/lib-any-colour.spec.ts or lib-stars.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-38.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAINT = 'lib-any-colour', STARS = 'lib-stars';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "a code with no # is not read", in: PAINT, file: "any-colour.js", from: "code = `#${code}`;", to: ";", test: "typed: a code" },
  { name: "a name goes out as a name", in: PAINT, file: "any-colour.js", from: "if (value && value !== input.value &&", to: "if (false &&", test: "typed: a code" },
  { name: "the form does not hear the code of a name", in: PAINT, file: "any-colour.js", from: "check(el, true); return say(input, 'input', 'change'); }", to: "check(el, true); return; }", test: "what the app hears" },
  { name: "words of the page count as a colour", in: PAINT, file: "any-colour.js", from: "|| NOT.test(code) ", to: "", test: "while one types" },
  { name: "what is seen through counts as a colour", in: PAINT, file: "any-colour.js", from: "a === b && /^#[\\da-f]{6}$/.test(a) ? a : null", to: "a.startsWith('#') ? a : '#000000'", test: "while one types" },
  { name: "a code that is none goes out with the form", in: PAINT, file: "any-colour.js", from: "|| input.value); }", to: "&& ''); }", test: "while one types" },
  { name: "the error shows while one types", in: PAINT, file: "any-colour.js", from: "{ draw(el); check(el, false); }\n", to: "{ draw(el); check(el, true); }\n", test: "while one types" },
  { name: "the error stays when the code is right", in: PAINT, file: "any-colour.js", from: "if (!wrong && ours.delete(input)) input.setCustomValidity('');", to: "", test: "while one types" },
  { name: "no colour looks as the last one", in: PAINT, file: "any-colour.js", from: "el.toggleAttribute('data-none', !code);", to: "", test: "no colour: empty" },
  { name: "empty is a fault", in: PAINT, file: "any-colour.js", from: "input.value.trim() !== '' && !read", to: "!read", test: "no colour: empty" },
  { name: "the box lies over the field before it", in: PAINT, file: "any-colour.js", from: "if (box && to && isOpen(box) && !box.contains(to)) box.hidePopover();", to: "", test: "by key, in the document" },
  { name: "each ready colour is a stop", in: PAINT, file: "any-colour.js", from: "  rove(options, options.find(option => option.ariaChecked === 'true'));\n", to: "", test: "by key, in the document" },
  { name: "the area says one number", in: PAINT, file: "any-colour.js", from: "if (area.dataset.text) set(", to: "if (false) set(", test: "the area by key" },
  { name: "Shift goes one step", in: PAINT, file: "any-colour.js", from: "e.shiftKey ? 10 : 1", to: "1", test: "the area by key" },
  { name: "up is darker", in: PAINT, file: "any-colour.js", from: "ArrowUp: ['light', far], ArrowDown: ['light', -far]", to: "ArrowUp: ['light', -far], ArrowDown: ['light', far]", test: "the area by key" },
  { name: "the form does not hear the box", in: PAINT, file: "any-colour.js", from: "  say(input, ...types);\n}", to: "}", test: "the ready colours" },
  { name: "black forgets the strength", in: PAINT, file: "any-colour.js", from: "if (!now.light) now.strength = was.strength;", to: "", test: "black and grey" },
  { name: "grey forgets the hue", in: PAINT, file: "any-colour.js", from: "if (!now.strength || !now.light) now.hue = was.hue;", to: "", test: "black and grey" },
  { name: "the hue of a white does not move", in: PAINT, file: "any-colour.js", from: "{ if (!isControlled(el)) { picked.set(el, at); draw(el); } return; }", to: "return draw(el);", test: "black and grey" },
  { name: "the range says no change", in: PAINT, file: "any-colour.js", from: "e.target === named(el, 'hue') && done(input)", to: "0", test: "the hue by key" },
  { name: "the mouse is lost outside the part", in: PAINT, file: "any-colour.js", from: "try { area.setPointerCapture(e.pointerId); } catch { /* an event that a script made has no pointer */ }", to: "", test: "by mouse" },
  { name: "a change at each step of the mouse", in: PAINT, file: "any-colour.js", from: "return lift(e); take(el, under(e, el), ['input']);", to: "return lift(e); take(el, under(e, el));", test: "by mouse" },
  { name: "no change when it lets go", in: PAINT, file: "any-colour.js", from: "if (fingers.delete(e.pointerId)) done(inputOf(el));", to: "fingers.delete(e.pointerId);", test: "by mouse" },
  { name: "a mouse with no button paints", in: PAINT, file: "any-colour.js", from: "    pointerup: lift,\n    pointercancel: lift,\n    lostpointercapture: lift,\n", to: "", test: "by mouse" },
  { name: "an arrow goes on and takes nothing", in: PAINT, file: "any-colour.js", from: "if (code) take(el, placeOf(el, code)); return; }", to: "return; }", test: "the ready colours" },
  { name: "the hand is on the wrong side", in: PAINT, file: "any-colour.js", from: "=== 'rtl' ? 1 - x : x", to: "=== 'rtl' ? x : x", test: "from right to left" },
  { name: "the arrows are on the wrong side", in: PAINT, file: "any-colour.js", from: "ahead = getComputedStyle(e.target).direction === 'rtl' ? -1 : 1", to: "ahead = 1", test: "from right to left" },
  { name: "the no of the app is not heard", in: PAINT, file: "any-colour.js", from: "if (!send(el, { value, ...at })) {", to: "send(el, { value, ...at }); if (false) {", test: "the app says no" },
  { name: "the range stays where the app said no", in: PAINT, file: "any-colour.js", from: "{ if (!isControlled(el)) draw(el); return; }", to: "return;", test: "the app says no" },
  { name: "it opens for a field that is off", in: PAINT, file: "any-colour.js", from: "listens(BOX, box => !can(inputOf(partOfBox(box))))", to: "listens(BOX)", test: "off and read only" },
  { name: "it stays open when the field goes off", in: PAINT, file: "any-colour.js", from: "if (box && isOpen(box) && !can(inputOf(el))) box.hidePopover();", to: "", test: "off and read only" },
  { name: "the page hangs when the field goes off", in: PAINT, file: "any-colour.js", from: "if (hue && hue.disabled === can(input)) hue.disabled", to: "if (hue) hue.disabled", test: "off and read only" },
  { name: "a reset is not seen outside the form", in: PAINT, file: "any-colour.js", from: "for (const el of outside(target, MINE)) if (!isControlled(el)) { draw(el); rule(el); }", to: "", test: "a reset brings" },
  { name: "what the app said of the input goes", in: PAINT, file: "any-colour.js", from: "if (!wrong && ours.delete(input))", to: "if (!wrong)", test: "a reset brings" },
  { name: "the box has no name of its own", in: PAINT, file: "any-colour.js", from: "      give(box, 'role', 'dialog');\n", to: "", test: "what a screen reader hears" },
  { name: "the words stay the old ones", in: STARS, file: "stars.js", from: "if (says.textContent !== words) says.textContent = words;", to: "", test: "by key, in the document" },
  { name: "the way back stays with no star", in: STARS, file: "stars.js", from: "hideIt(named(el, 'clear'), !on || on.matches(':disabled'));", to: "", test: "taken back" },
  { name: "the focus is lost with the button", in: STARS, file: "stars.js", from: "      boxesOf(el)[0].focus({ preventScroll: true });\n", to: "", test: "taken back" },
  { name: "the form does not hear that they went", in: STARS, file: "stars.js", from: "for (const type of ['input', 'change']) on.dispatchEvent", to: "for (const type of []) on.dispatchEvent", test: "taken back" },
  { name: "the app cannot keep them", in: STARS, file: "stars.js", from: "if (!on || !send(el, { value: '' })) return;", to: "if (!on) return;", test: "the app says no" },
  { name: "the words of the app are written over", in: STARS, file: "stars.js", from: "if (el && !isControlled(el)) draw(el); },\n    click", to: "if (el) draw(el); },\n    click", test: "the app says no" },
  { name: "a reset outside the form is not seen", in: STARS, file: "stars.js", from: "for (const el of outside(target, MINE)) if (!isControlled(el)) draw(el);", to: "", test: "a reset brings" },
  { name: "a set that is off has a way back", in: STARS, file: "stars.js", from: " || on.matches(':disabled')", to: "", test: "a reset brings" },
  { name: "six stars of five", in: STARS, file: "stars.js", from: "Math.min(MOST, Math.max(0, parseFloat(el.dataset.at) || 0))", to: "Math.max(0, parseFloat(el.dataset.at) || 0)", test: "a score" },
  { name: "a score is rounded", in: STARS, file: "stars.js", from: "+(at - whole).toFixed(3)", to: "Math.round(at - whole)", test: "a score" },
  { name: "a finger falls between two stars", in: STARS, file: "stars.css", from: "display: flex; width: max-content; }", to: "display: flex; gap: 6px; width: max-content; }", test: "by press" },
  { name: "the line is heard a second time", in: STARS, file: "stars.js", from: "give(says, 'aria-live', 'off'); ", to: "", test: "what a screen reader hears" },
  { name: "a fieldset that goes on leaves the button off", in: PAINT, file: "any-colour.js", from: "    sets(el);\n", to: "", test: "a fieldset round it" },
  { name: "a ready grey forgets the hue", in: PAINT, file: "any-colour.js", from: "if (code) take(el, placeOf(el, code));\n", to: "if (code) take(el, split(code));\n", test: "a ready grey" },
  { name: "an arrow to black forgets the hue", in: PAINT, file: "any-colour.js", from: "if (code) take(el, placeOf(el, code)); return; }", to: "if (code) take(el, split(code)); return; }", test: "a ready grey" },
  { name: "a fieldset that goes on brings no way back", in: STARS, file: "stars.js", from: "draw(el); sets(el); }", to: "draw(el); }", test: "a fieldset round it" },
  { name: "Enter that is held sends the form", in: STARS, file: "stars.js", from: "else if (held && e.key === 'Enter') e.preventDefault();", to: "", test: "Enter that is held" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `38.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
