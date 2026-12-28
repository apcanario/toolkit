#!/usr/bin/env node
// Planted faults in right click and in the field with extras: each must make a test of ui/tests/lib-right-click.spec.ts or lib-field-extras.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-14.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "the menu stays at the button", file: "right-click.js", from: "  hang(menu, at);\n", to: "", test: "a right click opens the menu of that thing" },
  { name: "the menu of the browser comes too", file: "right-click.js", from: "      e.preventDefault();\n      openHere(", to: "      openHere(", test: "a right click opens the menu of that thing" },
  { name: "the app hears no thing", file: "right-click.js", from: "if (item) send(partOf({ target: thing }, PART), { ...which, value, on, item });", to: "if (item) ;", test: "a right click opens the menu of that thing" },
  { name: "each button says that its menu is open", file: "hang.js", from: "on && (button === one || !all.includes(one))", to: "on", test: "a right click opens the menu of that thing" },
  { name: "the menu keeps the name of the first button", file: "menu.js", from: "if (!isControlled(menu) && openersOf(menu, root).includes(at)) name(menu, at, root);", to: "", test: "a right click opens the menu of that thing" },
  { name: "no key opens it", file: "right-click.js", from: "e.key === 'ContextMenu' || e.key === 'F10' && e.shiftKey", to: "e.key === 'ContextMenu'", test: "by key: Shift" },
  { name: "the focus goes to the button and not to where it was", file: "right-click.js", from: "if (at.nodeType === 1) show(menu, at);", to: "", test: "by key: Shift" },
  { name: "the end of the press closes the menu", file: "right-click.js", from: "menu.setPointerCapture(press.id);", to: ";", test: "held for half a second" },
  { name: "the menu of the browser over that of the thing", file: "right-click.js", from: "mine.contains(e.target) || ", to: "", test: "a second right click" },
  { name: "a mouse gets the mark of the keyboard", file: "right-click.js", from: "item.blur(); item.focus({ preventScroll: true, focusVisible: false });", to: "", test: "with a mouse the first item" },
  { name: "a link has no menu of the browser", file: "right-click.js", from: "'a[href], input", to: "'input", test: "the browser keeps its own menu" },
  { name: "a field has no menu of the browser", file: "right-click.js", from: "!target.closest(THEIRS) && ", to: "", test: "the browser keeps its own menu" },
  { name: "marked words cannot be copied", file: "right-click.js", from: " || down?.words && marked(e.target, root)", to: "", test: "the browser keeps its own menu" },
  { name: "Shift changes nothing", file: "right-click.js", from: " || e.shiftKey", to: "", test: "the browser keeps its own menu" },
  { name: "a button that is off opens its menu", file: "right-click.js", from: "opener && !isOff(opener) ?", to: "opener ?", test: "the browser keeps its own menu" },
  { name: "the no of the app is not heard", file: "right-click.js", from: "detail: { ...which, open } }))) e.preventDefault();", to: "detail: { ...which, open } }))) ;", test: "the app says no before" },
  { name: "the menu stays where the mouse was", file: "right-click.js", from: "if (this.of.isConnected) last = thing.getBoundingClientRect();", to: "", test: "it goes along with its thing" },
  { name: "the menu stays when its thing is out of view", file: "hang.js", from: "point ? at.of : at", to: "point ? null : at", test: "it goes along with its thing" },
  { name: "a hold does nothing", file: "right-click.js", from: "if (finger && !words && asked(target, root))", to: "if (false)", test: "held for half a second" },
  { name: "a finger that scrolls opens the menu", file: "right-click.js", from: "> STILL) clearTimeout(down.timer);", to: "> STILL) ;", test: "held for half a second" },
  { name: "the end of a hold presses the thing", file: "right-click.js", from: "if (press.finger) swallow(thing, root);", to: "", test: "held for half a second" },
  { name: "the end of a hold takes the focus out of the menu", file: "right-click.js", from: "if (down?.done && down.finger) e.preventDefault();", to: "", test: "held for half a second" },
  { name: "a row of a work table is said two times", file: "right-click.js", from: "by?.nodeType === 1 && by.hasAttribute('popovertarget') && thingOf(by)", to: "by?.nodeType === 1 && thingOf(by)", test: "in a work table" },
  { name: "the menu goes to another line when the app draws them again", file: "hang.js", from: "|| (same.length === 1 ? same[0] : null)", to: "|| all[0]", test: "the app draws the lines again" },
  { name: "nobody hears that the app drew the lines again", file: "hang.js", from: "pressed.get(box)?.isConnected, ", to: "", test: "the app draws the lines again" },
  { name: "a new line says that its menu is open", file: "hang.js", from: "pressed.get(box) ?? used.get(box)", to: "used.get(box)", test: "the app draws the lines again" },
  { name: "a menu that hangs at an end is at the other side of the mouse", file: "hang.js", from: "at.nodeType === 1 && box.dataset.from", to: "box.dataset.from", test: "a menu that hangs at the end" },
  { name: "two fingers are a hold", file: "right-click.js", from: "      clearTimeout(down?.timer); // for a second finger too: two are no hold\n      if (!e.isPrimary) return;\n", to: "      if (!e.isPrimary) return;\n      clearTimeout(down?.timer);\n", test: "held for half a second" },
  { name: "the focus is lost in the box of a table", file: "right-click.js", from: "  if (at.nodeType !== 1) opener.focus({ preventScroll: true });\n", to: "", test: "in a work table" },
  { name: "a press on a unit goes nowhere", file: "field-extras.js", from: "return input.focus();", to: "return;", test: "a unit is no part" },
  { name: "a unit is heard", file: "field-extras.js", from: "give(one, 'aria-hidden', true);", to: ";", test: "a unit with no aria-hidden" },
  { name: "the focus leaves the input", file: "field-extras.js", from: "&& partOf(e, PART)) e.preventDefault();", to: "&& partOf(e, PART)) ;", test: "the password is seen" },
  { name: "the button does not say that it is on", file: "field-extras.js", from: "{ set(button, 'aria-pressed', on); turn(input, on); }", to: "turn(input, on);", test: "the password is seen" },
  { name: "the password is sent as words", file: "field-extras.js", from: "if (e.submitter?.formNoValidate || !e.target.matches('[data-part=\"form\"]:invalid')) partsIn(e.target).forEach(hide);", to: "", test: "a password that is seen is not corrected" },
  { name: "after a reset it is still seen", file: "field-extras.js", from: "reset(e) { partsIn(e.target).forEach(hide); },", to: "", test: "a password that is seen is not corrected" },
  { name: "a password is corrected", file: "field-extras.js", from: "give(input, 'spellcheck', false);", to: "", test: "a password that is seen is not corrected" },
  { name: "the app writes the state and nothing changes", file: "field-extras.js", from: "    turn(input, button.getAttribute('aria-pressed') === 'true');\n", to: "", test: "the app says no; it writes" },
  { name: "a button that is off shows it", file: "field-extras.js", from: "if (!button || isOff(button)) return;", to: "if (!button) return;", test: "the app says no; it writes" },
  { name: "the input keeps its own width", file: "field-extras.css", from: "flex: 1; min-width: 0; width: 100%;", to: "flex: none;", test: "the input takes the room" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', f.file.startsWith('field-extras') ? 'lib-field-extras' : 'lib-right-click', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `14.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
