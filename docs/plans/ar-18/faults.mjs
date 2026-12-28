#!/usr/bin/env node
// Planted faults in the boxes that open beside a button: each must make a test of ui/tests/lib-hang.spec.ts red. The faults of a look (a target that is too small, dense or not; the list of what is not drawn) stand in ui/tests/front-check.spec.ts, "desk".
//   node docs/plans/ar-18/faults.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: "the box covers its button", file: "hang.js", from: "r.bottom + GAP : r.top", to: "r.top : r.top", test: "in the middle: under" },
  { name: "the box goes out of the window", file: "hang.js", from: "Math.round(Math.max(EDGE, Math.min(v, room - EDGE - size)))", to: "Math.round(v)", test: "at the right edge" },
  { name: "never over the button", file: "hang.js", from: "fits[first] >= h || fits[first] >= fits[other] ? first : other", to: "first", test: "at the foot: over" },
  { name: "beside has one side only", file: "hang.js", from: "fits[back] >= w ? back : null", to: "null", test: "beside at the right edge" },
  { name: "from right to left it begins at the wrong end", file: "hang.js", from: "rtl ? r.right - w : r.left", to: "r.left", test: "from right to left it begins" },
  { name: "a high box has no greatest height", file: "hang.css", from: " max-height: var(--hang-high, 100vh);", to: "", test: "higher than its room" },
  { name: "it hangs on a button that nobody sees", file: "hang.js", from: "if (inView(at)) place(box, at, anew); else close();", to: "place(box, at, anew);", test: "in a box that scrolls" },
  { name: "a new size of the box is not heard", file: "hang.js", from: "  sizes.observe(box);\n", to: "", test: "it goes along when it gets other content" },
  { name: "the focus does not go back", file: "hang.js", from: "opener?.focus?.({ preventScroll: true });", to: "opener;", test: "click outside and its own button" },
  { name: "the button does not say that it is open", file: "hang.js", from: "set(button, 'aria-expanded', on); };", to: "set(button, 'data-x', on); };", test: "click outside and its own button" },
  { name: "the box stays over the place that has the focus", file: "hang.js", from: "&& !openersOf(box, root).includes(to)) box.hidePopover();", to: "&& false) box.hidePopover();", test: "click outside and its own button" },
  { name: "the app cannot refuse", file: "hang.js", from: "if (on && !go && !isControlled(box)) return e.preventDefault();", to: "", test: "popover: the app says no" },
  { name: "one Escape closes all that is under it too", file: "hang.js", from: "  e.preventDefault();\n  e.stopImmediatePropagation();\n", to: "", test: "one Escape closes one thing" },
  { name: "Escape is nobody's until the next frame", file: "hang.js", from: "    if (on) { given.delete(box); enter(box, () => hide(box)); }\n", to: "    if (on) given.delete(box);\n", test: "one Escape closes one thing" },
  { name: "the box has no name", file: "popover.js", from: "set(el, 'aria-labelledby', idOf(head, root));", to: "head;", test: "click outside and its own button" },
  { name: "the words of a tooltip come at once", file: "tooltip.js", from: "const WAIT = 500", to: "const WAIT = 0", test: "after a rest of the mouse" },
  { name: "the words go under the mouse", file: "tooltip.js", from: "const inWords = (e, to = e.target) => !!now && to?.nodeType === 1 && now.el.contains(to);", to: "const inWords = () => false;", test: "after a rest of the mouse" },
  { name: "no words for the keyboard", file: "tooltip.js", from: "one.at.matches(':focus-visible')) { clearTimeout(next);", to: "false) { clearTimeout(next);", test: "after a rest of the mouse" },
  { name: "the words stay when the focus goes", file: "tooltip.js", from: "focusout(e) { if (now?.at === e.target) close(); },", to: "", test: "after a rest of the mouse" },
  { name: "a press leaves the words", file: "tooltip.js", from: "pressed = one.at; if (same(one)) close();", to: "", test: "a press takes it away" },
  { name: "a finger gets words that nothing takes away", file: "tooltip.js", from: "      if (e.pointerType === 'touch') return;\n", to: "", test: "a press takes it away" },
  { name: "the focus is not in the open menu", file: "menu.js", from: "itemsOf(menu).at(end ? -1 : 0)?.focus({ preventScroll: true })", to: "menu", test: "opens from the button" },
  { name: "the arrows stop at the end", file: "menu.js", from: "ArrowDown: (at + 1) % n", to: "ArrowDown: Math.min(at + 1, n - 1)", test: "opens from the button" },
  { name: "a letter does nothing", file: "menu.js", from: "startsWith(key.toLowerCase())", to: "startsWith('?')", test: "opens from the button" },
  { name: "an item that is off cannot be found", file: "menu.js", from: "&& !item.hidden && !item.disabled)", to: "&& !item.hidden && !isOff(item))", test: "opens from the button" },
  { name: "an item that is off does its work", file: "menu.js", from: "if (menu && isOff(item)) return e.preventDefault();", to: "", test: "opens from the button" },
  { name: "no roles", file: "menu.js", from: "item.hasAttribute('aria-checked') ? 'menuitemcheckbox' : 'menuitem'", to: "'menuitem'", test: "opens from the button" },
  { name: "the app is told while the menu is open", file: "menu.js", from: "  hide(topOf(menu));\n  if (send(menu, { value, on, item }) && tick) set(item, 'aria-checked', on);", to: "  if (send(menu, { value, on, item }) && tick) set(item, 'aria-checked', on);\n  hide(topOf(menu));", test: "an item is told" },
  { name: "the tick does not turn", file: "menu.js", from: "&& tick) set(item, 'aria-checked', on);", to: "&& false) set(item, 'aria-checked', on);", test: "an item is told" },
  { name: "a third level opens", file: "menu.js", from: "!!parentOf(menu) && !!parentOf(parentOf(menu))", to: "false", test: "one level below" },
  { name: "the level below closes on the way to it", file: "menu.js", from: "REST = 200;", to: "REST = 0;", test: "one level below" },
  { name: "the mouse does not open the level below", file: "menu.js", from: "        if (below) show(below, item);\n", to: "", test: "one level below" },
  { name: "from right to left the arrows do not turn", file: "menu.js", from: "rtl(menu) ? ['ArrowLeft', 'ArrowRight'] : ", to: "false ? [] : ", test: "menu, from right to left" },
  { name: "a box in a box takes the limit of the one round it", file: "hang.js", from: "put('--hang-high', 'none');", to: "box.style.removeProperty('--hang-high');", test: "a long level below" },
  { name: "the words come while the browser closes the box", file: "tooltip.js", from: "next = setTimeout(() => { if (one.at.getRootNode().activeElement === one.at) show(one.el, one.at); });", to: "show(one.el, one.at);", test: "a tooltip on the button of a menu" },
  { name: "the browser does not know which button opened it", file: "hang.js", from: "at?.nodeType === 1 ? { source: at } : {}", to: "", test: "a menu from a button in a box" },
  { name: "the focus in the second box closes the first", file: "hang.js", from: "!holds(box, to)", to: "!box.contains(to)", test: "a second box from a button in a box" },
  { name: "the page moves the button and the box stays", file: "hang.js", from: "  look();\n", to: "", test: "the page moves the button with no scroll" },
  { name: "a menu with no name", file: "menu.js", from: "button.getAttribute('aria-labelledby') ?? idOf(button, root)", to: "idOf(button, root)", test: "has its name from a tooltip" },
  { name: "a box that does not hold the button cuts it", file: "hang.js", from: "out = s.position === 'absolute';", to: "out = false;", test: "does not hold it is in view" },
  { name: "a new button is a button that went", file: "hang.js", from: "if (now) { used.set(box, at = now); tell(box, home, true); }", to: "", test: "It draws the button again" },
  { name: "the button says that a box is open that is gone", file: "hang.js", from: "{ tell(box, home, false); return stop(); }", to: "return stop();", test: "It draws the button again" },
  { name: "a key that is held chooses", file: "menu.js", from: "if (e.repeat && (key === 'Enter' || key === ' ')) return e.preventDefault();", to: "", test: "a key that is held" },
  { name: "a list in the box jumps to its top", file: "hang.js", from: "  restore?.();\n", to: "", test: "a list that scrolls in the box" },
  { name: "a field that a hand takes shows its words", file: "tooltip.js", from: "one.at !== hand && ", to: "", test: "a text field that a mouse" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', 'lib-hang', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: String(f.n) } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
