#!/usr/bin/env node
// Planted faults in doors and in compare: each must make a test of ui/tests/lib-doors.spec.ts or lib-compare.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-23/faults-1.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "two are open", in: 'lib-doors', file: "doors.js", from: "on = door === open;", to: "on = door === open || isOpen(door);", test: "none is open in the markup, or two" },
  { name: "a closed one can be reached", in: 'lib-doors', file: "doors.js", from: "body.inert = !on;", to: "0;", test: "one is open, each name" },
  { name: "they never lie under each other", in: 'lib-doors', file: "doors.js", from: "under = wide - ", to: "under = false && wide - ", test: "one is open, each name" },
  { name: "the number of doors is not told", in: 'lib-doors', file: "doors.js", from: "el.style.setProperty('--doors-many', many)", to: "0", test: "one is open, each name" },
  { name: "the app cannot say no", in: 'lib-doors', file: "doors.js", from: "|| !yes) return;", to: ") return;", test: "the app says no" },
  { name: "the focus is lost with the one that closes", in: 'lib-doors', file: "doors.js", from: "name.focus({ preventScroll: true });", to: "0;", test: "the app says no" },
  { name: "the focus is lost with an app that draws", in: 'lib-doors', file: "doors.js", from: "focused = name === root.activeElement", to: "focused = false", test: "draws all of it again" },
  { name: "the arrows open", in: 'lib-doors', file: "doors.js", from: "names[(to + names.length) % names.length].focus();", to: "names[(to + names.length) % names.length].focus(); show(el, doorsOf(el)[(to + names.length) % names.length]);", test: "all by key" },
  { name: "the arrows do not turn round", in: 'lib-doors', file: "doors.js", from: "'rtl' ? -1 : 1, under", to: "'rtl' ? 1 : 1, under", test: "from right to left" },
  { name: "the same arrows under each other", in: 'lib-doors', file: "doors.js", from: "...under ? {", to: "...false ? {", test: "under each other: the arrows" },
  { name: "the name is out of the window", in: 'lib-doors', file: "doors.js", from: "name.scrollIntoView({ block: 'nearest', inline: 'nearest' })", to: "0", test: "stays in the window" },
  { name: "a door that comes is not counted", in: 'lib-doors', file: "doors.js", from: "for (const one of [el, ...doorsOf(el)])", to: "for (const one of [])", test: "the window changes" },
  { name: "a hidden door counts", in: 'lib-doors', file: "doors.js", from: " && !one.hidden)", to: ")", test: "that is hidden" },
  { name: "one inside of another is taken for its own", in: 'lib-doors', file: "doors.js", from: "[...el.children].filter(one => one.dataset.el === 'door'", to: "all(el, '[data-el=\"door\"]').filter(one => true", test: "one in another" },
  { name: "words break anew on the way", in: 'lib-doors', file: "doors.css", from: "grid-area: 2 / 1; width: var(--door-wide);", to: "grid-area: 2 / 1;", test: "it slides" },
  { name: "a page has a least width for its buttons", in: 'lib-doors', file: "doors.css", from: "min-width: 0; max-width: none; min-height", to: "max-width: none; min-height", test: "one is open, each name" },
  { name: "a strip is as high as its name alone", in: 'lib-doors', file: "doors.css", from: "grid-area: 1 / 1 / 3 / 2; display: flex;", to: "grid-area: 1 / 1; display: flex;", test: "one is open, each name" },
  { name: "no script, and all but one is away", in: 'lib-doors', file: "doors.css", from: "[data-part=\"doors\"] > [data-el=\"door\"] { grid-template-rows: auto auto; }", to: "[data-part=\"doors\"] > [data-el=\"door\"] { grid-template-rows: auto 0; }", test: "with no script" },
  { name: "the second picture has the size of its file", in: 'lib-compare', file: "compare.css", from: "picture > img { height: 100%; max-height: none; }", to: "picture > img { width: auto; }", test: "lie on each other" },
  { name: "it is stretched", in: 'lib-compare', file: "compare.css", from: "object-fit: contain; translate", to: "translate", test: "lie on each other" },
  { name: "the second one does not come nearer", in: 'lib-compare', file: "compare.js", from: "['first', 'second'].map(name => named(el, name)?.firstElementChild)", to: "['first'].map(name => named(el, name)?.firstElementChild)", test: "lie on each other" },
  { name: "the words of the line stay", in: 'lib-compare', file: "compare.js", from: "set(input, 'aria-valuetext', words);", to: "give(input, 'aria-valuetext', words);", test: "the line by key" },
  { name: "a press does nothing", in: 'lib-compare', file: "compare.js", from: "up(e, at, from) { if (", to: "up(e, at, from) { if (false && ", test: "a press on the picture" },
  { name: "the app hears nothing of a drag", in: 'lib-compare', file: "compare.js", from: "{ show(el); input.dispatchEvent(new Event('input', { bubbles: true, composed: true })); }\n  if", to: "show(el);\n  if", test: "a press on the picture" },
  { name: "the line does not come back", in: 'lib-compare', file: "compare.js", from: "if (at > 0 && at < 1) v.back = at;", to: "", test: "a name shows all" },
  { name: "the ways over the picture are always there", in: 'lib-compare', file: "compare.js", from: "moves.hidden = !(farX || farY);", to: "moves.hidden = false;", test: "nearer by key" },
  { name: "the focus goes with the buttons", in: 'lib-compare', file: "compare.js", from: "(named(el, 'more') ?? inputOf(el)).focus({ preventScroll: true })", to: "0", test: "nearer by key" },
  { name: "left is right", in: 'lib-compare', file: "compare.js", from: "left: by(1, 0)", to: "left: by(-1, 0)", test: "nearer by key" },
  { name: "the wheel alone comes nearer", in: 'lib-compare', file: "compare.js", from: "wheel: e => e.ctrlKey || e.metaKey,", to: "", test: "the wheel alone" },
  { name: "the mouse never moves the picture", in: 'lib-compare', file: "compare.js", from: "> NEAR) what = 'picture'", to: "> 1e5) what = 'picture'", test: "the wheel alone" },
  { name: "a finger takes the scroll", in: 'lib-compare', file: "compare.css", from: "touch-action: pan-y;", to: "touch-action: none;", test: "by finger" },
  { name: "a finger that scrolls moves the line", in: 'lib-compare', file: "compare.js", from: "!what && Math.hypot(at.x - from.x, at.y - from.y) <= STILL", to: "!what", test: "by finger, at the end" },
  { name: "two fingers do not come nearer", in: 'lib-compare', file: "zoom.js", from: "to(next.far / two.far", to: "to(1", test: "by finger" },
  { name: "the finger does not turn round", in: 'lib-compare', file: "compare.js", from: "return isRtl(stage) ? 1 - part : part;", to: "return part;", test: "from right to left" },
  { name: "the picture does not turn round", in: 'lib-compare', file: "compare.css", from: "[data-part=\"compare\"]:dir(rtl) [data-el=\"second\"]", to: "[data-part=\"never\"] [data-el=\"second\"]", test: "from right to left" },
  { name: "off, and a finger moves it", in: 'lib-compare', file: "compare.js", from: "const off = () => !can(inputOf(el));", to: "const off = () => false;", test: "off the line stays" },
  { name: "the app does it, and the library too", in: 'lib-compare', file: "compare.js", from: "if (!isControlled(el)) drawLine(el);", to: "drawLine(el);", test: "off the line stays" },
  { name: "no script, and the second one lies on the first", in: 'lib-compare', file: "compare.css", from: "[data-part=\"compare\"] [data-el=\"second\"] { position: static;", to: "[data-part=\"compare\"] [data-el=\"second\"] {", test: "no script" },
  { name: "an img in a picture has the size of its file", in: 'lib-compare', file: "compare.css", from: "[data-el=\"second\"]) > picture > img { box-sizing", to: "[data-el=\"second\"]) > picture > svg { box-sizing", test: "in a picture" },
  { name: "a second finger leaves the drag open", in: 'lib-compare', file: "compare.js", from: "put(el, partOfLine(inputOf(el)), true); }", to: "}", test: "ends the drag" },
  { name: "it is held for ever", in: 'lib-compare', file: "compare.js", from: "if (what === 'line') { el.removeAttribute('data-held');", to: "if (what === 'line') {", test: "ends the drag" },
  { name: "the names of a line that is off can be pressed", in: 'lib-compare', file: "compare.js", from: "set(button, 'aria-disabled', !can(input));", to: "", test: "off the line stays" },
  { name: "a person is pulled back", in: 'lib-doors', file: "doors.js", from: "!left.signal.aborted && ", to: "", test: "goes on in the meantime" },
  { name: "a gap when a slide is broken off", in: 'lib-doors', file: "doors.css", from: "flex-grow: 1000;", to: "flex-grow: 1;", test: "broken off" },
  { name: "a long word is cut", in: 'lib-doors', file: "doors.css", from: "min-height: var(--door-strip); overflow-wrap: anywhere;", to: "min-height: var(--door-strip);", test: "long word" },
  { name: "a page has a margin for each heading", in: 'lib-doors', file: "doors.css", from: "z-index: 1; margin: 0; padding: 0;", to: "z-index: 1;", test: "rules of a page" },
  { name: "a page has a margin for each button", in: 'lib-doors', file: "doors.css", from: "{ margin: 0; height: auto;", to: "{ height: auto;", test: "rules of a page" },
  { name: "a fieldset that is off is not seen", in: 'lib-compare', file: "compare.js", from: "!input.matches(':disabled')", to: "!isOff(input)", test: "in a fieldset" },
  { name: "nobody hears of the fieldset", in: 'lib-compare', file: "compare.js", from: "inSets(el); ", to: "", test: "in a fieldset" },
  { name: "a page has a height for each button", in: 'lib-doors', file: "doors.css", from: "margin: 0; height: auto; min-width", to: "margin: 0; min-width", test: "rules of a page" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `231.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
