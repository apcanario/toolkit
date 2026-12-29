#!/usr/bin/env node
// Planted faults in handles, and in what stage got for it: each must make a test of ui/tests/lib-handles.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-23/faults-4.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "a hand counts px of the screen", in: 'lib-handles', file: "handles.js", from: "x: Math.round(from.x + x / scale)", to: "x: Math.round(from.x + x)", test: "at each size of the work" },
  { name: "a size counts px of the screen", in: 'lib-handles', file: "handles.js", from: "spun(x / scale, y / scale, -from.turn)", to: "spun(x, y, -from.turn)", test: "at each size of the work" },
  { name: "the box is seen at another place than its numbers", in: 'lib-handles', file: "handles.js", from: "y = r.y - v.y + b.y * at.scale", to: "y = r.y - v.y + b.y", test: "at each size of the work" },
  { name: "the other corner goes along", in: 'lib-handles', file: "handles.js", from: "[x, y] = spun(sx * (wide - b.wide) / 2, sy * (high - b.high) / 2, b.turn)", to: "[x, y] = [0, 0]", test: "at each size of the work" },
  { name: "a side changes both numbers", in: 'lib-handles', file: "handles.js", from: "way.includes('right') - way.includes('left')", to: "1", test: "a side changes one number" },
  { name: "a turned box is sized as a straight one", in: 'lib-handles', file: "handles.js", from: "spun(x / scale, y / scale, -from.turn)", to: "[x / scale, y / scale]", test: "a side changes one number" },
  { name: "the far corner of a turned box moves", in: 'lib-handles', file: "handles.js", from: "sy * (high - b.high) / 2, b.turn)", to: "sy * (high - b.high) / 2, 0)", test: "a side changes one number" },
  { name: "Shift does nothing to the form", in: 'lib-handles', file: "handles.js", from: "keeps(box) !== e.shiftKey", to: "keeps(box)", test: "a side changes one number" },
  { name: "data-keep does nothing to a number", in: 'lib-handles', file: "handles.js", from: "if (name === 'wide') to.high = from.high * to.wide / from.wide;", to: "", test: "a side changes one number" },
  { name: "it turns twice as fast", in: 'lib-handles', file: "handles.js", from: "from.turn + angle(e) - first", to: "from.turn + 2 * (angle(e) - first)", test: "turned by hand" },
  { name: "a turn under 0", in: 'lib-handles', file: "handles.js", from: "turn: (turn % 360 + 360) % 360 }, room); return fits", to: "turn }, room); return fits", test: "turned by hand" },
  { name: "Shift does not turn by 15", in: 'lib-handles', file: "handles.js", from: "step = e.shiftKey ? SHIFT : 1", to: "step = 1", test: "turned by hand" },
  { name: "the handle that turns it goes to another side in the hand", in: 'lib-handles', file: "handles.js", from: "if (!turner || held?.box === box) return;", to: "if (!turner) return;", test: "turned by hand" },
  { name: "it goes out of the work", in: 'lib-handles', file: "handles.js", from: "return { ...b, x: b.x + by(a, c), y: b.y + by(d, e) };", to: "return b;", test: "it stays in the work" },
  { name: "a size goes out of the work", in: 'lib-handles', file: "handles.js", from: "part = Math.min(1, ...goes.map(", to: "part = Math.min(1, ...[].map(", test: "it stays in the work" },
  { name: "there is no least size", in: 'lib-handles', file: "handles.js", from: "Math.max(Math.min(least, old), Math.round(old + by))", to: "Math.round(old + by)", test: "it stays in the work" },
  { name: "a turn with no room", in: 'lib-handles', file: "handles.js", from: "return fits(to, room) ? to : b;", to: "return to;", test: "it stays in the work" },
  { name: "the app puts it out of the work", in: 'lib-handles', file: "handles.js", from: "write(box, fitted(at.wants, roomOf(box)));", to: "write(box, at.wants);", test: "it stays in the work" },
  { name: "data-free is not read", in: 'lib-handles', file: "handles.js", from: "free: box.hasAttribute('data-free')", to: "free: false", test: "it stays in the work" },
  { name: "a number that is typed does nothing", in: 'lib-handles', file: "handles.js", from: "change(e) {", to: "changed(e) {", test: "by number" },
  { name: "the field keeps what does not fit", in: 'lib-handles', file: "handles.js", from: "if (filled.get(input) !== value || anew)", to: "if (filled.get(input) !== value)", test: "by number" },
  { name: "the plus is never off", in: 'lib-handles', file: "handles.js", from: "set(input, 'max', tidy(most[name]));", to: "input.removeAttribute('max');", test: "by number" },
  { name: "nothing is 0", in: 'lib-handles', file: "handles.js", from: "if (input.value !== '' && Number", to: "if (Number", test: "by number" },
  { name: "what one types goes when the app writes another number", in: 'lib-handles', file: "handles.js", from: "if (filled.get(input) !== value || anew)", to: "if (true)", test: "by number" },
  { name: "the page takes the arrows", in: 'lib-handles', file: "handles.js", from: "e.preventDefault();\n      const [x, y]", to: "const [x, y]", test: "all by key" },
  { name: "Shift moves it", in: 'lib-handles', file: "handles.js", from: ": e.shiftKey ? pulled(", to: ": false ? pulled(", test: "all by key" },
  { name: "R does not turn it", in: 'lib-handles', file: "handles.js", from: "e.key.toLowerCase() === 'r'", to: "e.key === '~'", test: "all by key" },
  { name: "the stage takes the arrows of the box", in: 'lib-handles', file: "stage.js", from: "|| !way && overs.get(el)?.has(e.target))", to: "|| overs.get(el)?.has(e.target))", test: "all by key" },
  { name: "the keys of the zoom are lost on a box", in: 'lib-handles', file: "stage.js", from: "|| !way && overs.get(el)?.has(e.target))", to: ")", test: "all by key" },
  { name: "nothing is said", in: 'lib-handles', file: "handles.js", from: "told.textContent =", to: "told.title =", test: "all by key" },
  { name: "Escape does nothing", in: 'lib-handles', file: "handles.js", from: "if (e.key === 'Escape' && held)", to: "if (false)", test: "Escape gives back" },
  { name: "after Escape the hand goes on", in: 'lib-handles', file: "handles.js", from: "if (off || !moved && ", to: "if (!moved && ", test: "Escape gives back" },
  { name: "the app cannot say no", in: 'lib-handles', file: "handles.js", from: "if (!same(from, to) && !send(", to: "if (!same(from, to) && send(", test: "Escape gives back" },
  { name: "a press moves it", in: 'lib-handles', file: "handles.js", from: "(e.pointerType === 'mouse' ? 3 : STILL)", to: "0", test: "Escape gives back" },
  { name: "a handle grows with the work", in: 'lib-handles', file: "handles.css", from: "width: var(--handles-hit); height: var(--handles-hit); margin", to: "width: 10%; height: 10%; margin", test: "a handle is 44 px" },
  { name: "the handles of a small box lie on each other", in: 'lib-handles', file: "handles.css", from: "inset: min(0px, 50% - var(--handles-hit)); }", to: "inset: 0; }", test: "a handle is 44 px" },
  { name: "no room for a handle at the edge", in: 'lib-handles', file: "handles.js", from: "edge: () => edgeOf(box)", to: "edge: () => 0", test: "a handle is 44 px" },
  { name: "the handles of a small box go out of the place", in: 'lib-handles', file: "handles.js", from: "around.style.translate = spun(...by, b.turn).map(n => `${n}px`).join(' ');", to: "", test: "a handle is 44 px" },
  { name: "the one that turns it is always over it", in: 'lib-handles', file: "handles.js", from: "?? 'in');", to: "&& 'top');", test: "a handle is 44 px" },
  { name: "the page scrolls under a hand on the box", in: 'lib-handles', file: "stage.js", from: "mine = taken ? true : null;", to: "mine = null;", test: "by finger" },
  { name: "a second finger goes on with the box", in: 'lib-handles', file: "stage.js", from: "to(by, x, y) { free();", to: "to(by, x, y) {", test: "by finger" },
  { name: "a frame round all of it holds the page", in: 'lib-handles', file: "handles.js", from: "if (a + b < 1 && c + d < 1) return null;", to: "", test: "by finger" },
  { name: "it waits until the glide is over", in: 'lib-handles', file: "handles.js", from: "requestAnimationFrame(() => { at.waits = false; lay(box); });", to: "setTimeout(() => { at.waits = false; lay(box); }, 350);", test: "it goes along" },
  { name: "another work keeps the old place", in: 'lib-handles', file: "handles.js", from: "if (at.size !== size) {", to: "if (!at.size) {", test: "hidden, the numbers" },
  { name: "a frame with no numbers is nothing", in: 'lib-handles', file: "handles.js", from: "wide: now.wide || wide - now.x", to: "wide: now.wide", test: "a crop frame" },
  { name: "all boxes have handles", in: 'lib-handles', file: "handles.css", from: "[data-part=\"handles\"] [data-el=\"box\"]:not([data-on]) > [data-el=\"grips\"] > * { display: none; }", to: "", test: "two things" },
  { name: "the numbers are those of the first box", in: 'lib-handles', file: "handles.js", from: "list.find(b => b.hasAttribute('data-on')) ?? list[0]", to: "list[0]", test: "two things" },
  { name: "the focus does not choose", in: 'lib-handles', file: "handles.js", from: "focusin(e) {", to: "focusedin(e) {", test: "two things" },
  { name: "the stage tells the app of the room for the handles", in: 'lib-handles', file: "stage.js", from: "draw(el); quiet(el);\n}", to: "draw(el);\n}", test: "the stage alone" },
  { name: "hidden, the numbers go", in: 'lib-handles', file: "handles.js", from: " || !work.offsetWidth || !work.offsetHeight) return; //", to: ") return; //", test: "hidden, the numbers" },
  { name: "a small work makes the box small for ever", in: 'lib-handles', file: "handles.js", from: "if (!same(now, at.gave)) at.wants =", to: "at.wants =", test: "hidden, the numbers" },
  { name: "a box that comes later is not seen", in: 'lib-handles', file: "handles.js", from: "  sync: bring,\n", to: "", test: "comes later, goes" },
  { name: "a box that is gone sends a word", in: 'lib-handles', file: "handles.js", from: "if (moved && box.isConnected)", to: "if (moved)", test: "comes later, goes" },
  { name: "the arrows bring the box out of view", in: 'lib-handles', file: "handles.js", from: "      show(stageOf(box), named(box, 'grips') ?? box);\n", to: "", test: "by key a box stays" },
  { name: "a box with the focus is not seen", in: 'lib-handles', file: "handles.js", from: "box.matches(':focus-visible')) show(", to: "false) show(", test: "by key a box stays" },
  { name: "another box covers the handles", in: 'lib-handles', file: "handles.css", from: "> [data-el=\"grips\"] { z-index: 2; }", to: "> [data-el=\"grips\"] { z-index: auto; }", test: "lie on each other" },
  { name: "the picture of the one that is on is lifted too", in: 'lib-handles', file: "handles.css", from: "[data-on]::after { z-index: 1; }", to: "[data-on] { z-index: 1; }", test: "lie on each other" },
  { name: "the one that is on takes each press", in: 'lib-handles', file: "handles.js", from: ".findLast(b => under.some(u => b.contains(u)))", to: ".findLast(b => b.hasAttribute('data-on'))", test: "lie on each other: one" },
  { name: "two clicks on a box come nearer", in: 'lib-handles', file: "handles.js", from: "} return true; },", to: "} return moved; },", test: "lie on each other: one" },
  { name: "the veil ends", in: 'lib-handles', file: "handles.js", from: "Math.ceil(r.width + r.height + v.width + v.height)", to: "600", test: "the veil" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '12000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `234.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
