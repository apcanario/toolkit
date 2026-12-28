#!/usr/bin/env node
// Planted faults in the pick in levels, and in the product menu: each must make a test of ui/tests/lib-pick-in-levels.spec.ts or lib-product-menu.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-32.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const LEVELS = 'lib-pick-in-levels', PRODUCTS = 'lib-product-menu';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "an end is taken on the way there", in: LEVELS, file: "pick-in-levels.js", from: "list[to]?.focus(); }\n      e.preventDefault", to: "list[to]?.focus(); list[to]?.click(); }\n      e.preventDefault", test: "all by key: open, back" },
  { name: "the app hears nothing", in: LEVELS, file: "pick-in-levels.js", from: "for (const type of ['input', 'change'])", to: "for (const type of [])", test: "all by key: open, back" },
  { name: "the app does not hear the way", in: LEVELS, file: "pick-in-levels.js", from: "{ value, way: wayTo(el, value), item: option }", to: "{ value, item: option }", test: "all by key: open, back" },
  { name: "the level that one left stays open", in: LEVELS, file: "pick-in-levels.js", from: "return go(el, over.slice(0, -1), root, over.at(-1));", to: "return go(el, over, root, over.at(-1));", test: "all by key: open, back" },
  { name: "the words of the field stay the old ones", in: LEVELS, file: "pick-in-levels.js", from: "write(way, before); write(last, end);", to: "write(way, before);", test: "all by key: open, back" },
  { name: "it opens at the first level and not at the value", in: LEVELS, file: "pick-in-levels.js", from: "way: wayTo(el, named(el, 'input').value), waits", to: "way: [], waits", test: "Escape from any level" },
  { name: "one comes in at the first and not at the chosen one", in: LEVELS, file: "pick-in-levels.js", from: "  return list.find(option => option.value && way.includes(option.value)) ??", to: "  return", test: "all by key: open, back" },
  { name: "each option is a stop", in: LEVELS, file: "pick-in-levels.js", from: "option === stop ? 0 : -1", to: "0", test: "one stop" },
  { name: "the input that nobody sees is a stop", in: LEVELS, file: "pick-in-levels.js", from: "give(input, 'tabindex', -1); ", to: "", test: "one stop" },
  { name: "a focus for the input stays there", in: LEVELS, file: "pick-in-levels.js", from: "if (el && e.target === named(el, 'input')) return named(el, 'opener')?.focus();", to: "", test: "the name of the field" },
  { name: "the button does not say that it is wrong", in: LEVELS, file: "pick-in-levels.js", from: "for (const name of ['aria-invalid', 'aria-describedby'])", to: "for (const name of ['aria-describedby'])", test: "the name of the field" },
  { name: "nobody hears that it became wrong", in: LEVELS, file: "pick-in-levels.js", from: "see(input, ['aria-invalid', 'aria-describedby', 'required', 'disabled', 'readonly']);", to: "see(input, ['disabled', 'readonly']);", test: "the name of the field" },
  { name: "the arrows do not open it", in: LEVELS, file: "pick-in-levels.js", from: "if (!open.has(el)) show(named(el, 'box'), e.target);", to: "", test: "the arrows open it" },
  { name: "one that is off is taken", in: LEVELS, file: "pick-in-levels.js", from: "if (isOff(option) || !can(named(el, 'input'))) return;", to: "if (!can(named(el, 'input'))) return;", test: "one that is off" },
  { name: "a space in a word takes the option", in: LEVELS, file: "pick-in-levels.js", from: "!(key === ' ' && isTyping(el, e.timeStamp))", to: "true", test: "letters find" },
  { name: "the open branch beside it stays open", in: LEVELS, file: "pick-in-levels.js", from: "set(option, 'aria-expanded', way.includes(option.value));", to: "set(option, 'aria-expanded', option.ariaExpanded === 'true' || way.includes(option.value));", test: "by mouse" },
  { name: "a branch does not say that it holds the chosen one", in: LEVELS, file: "pick-in-levels.js", from: "option.toggleAttribute('data-holds', holds);", to: "0;", test: "by mouse" },
  { name: "the same one again is a change", in: LEVELS, file: "pick-in-levels.js", from: "does = input.value !== value && send", to: "does = send", test: "by mouse" },
  { name: "a phone gets columns", in: LEVELS, file: "pick-in-levels.js", from: "levels * wide > document.documentElement.clientWidth - EDGE", to: "false", test: "on a phone one level" },
  { name: "the way back is always there", in: LEVELS, file: "pick-in-levels.js", from: "hideIt(back, !narrow || !way.length)", to: "hideIt(back, !narrow)", test: "on a phone one level" },
  { name: "the button for the way back does nothing", in: LEVELS, file: "pick-in-levels.js", from: "&& way.length) go(", to: "&& false) go(", test: "on a phone one level" },
  { name: "from the way back no arrow goes back", in: LEVELS, file: "pick-in-levels.js", from: ": wayOf(el);\n      if (key", to: ": [];\n      if (key", test: "on a phone one level" },
  { name: "another width changes nothing", in: LEVELS, file: "pick-in-levels.js", from: "addEventListener('resize', room);\n      // the", to: "// the", test: "the window gets another width" },
  { name: "room is asked for the open levels alone", in: LEVELS, file: "pick-in-levels.js", from: "[...parents.keys()].map(deep)", to: "levelsOf(el).length", test: "the window gets another width" },
  { name: "a level that is on its way is asked for again", in: LEVELS, file: "pick-in-levels.js", from: "  if (late && level.getAttribute('aria-busy') === 'true' && state.way.at(-1) === into) return;\n", to: "", test: "a level that comes later while" },
  { name: "the focus does not go in when the level came", in: LEVELS, file: "pick-in-levels.js", from: "return land(el); }\n    // the app", to: "return; }\n    // the app", test: "a level that comes later: words" },
  { name: "the focus is taken from a person who went on", in: LEVELS, file: "pick-in-levels.js", from: "(at === named(el, 'back') || at?.value === wait || nowhere(root))", to: "true", test: "a level that comes later while" },
  { name: "it waits for ever", in: LEVELS, file: "pick-in-levels.js", from: "set(level, 'aria-busy', false); if", to: "if", test: "a level that comes later while" },
  { name: "on a phone the focus is lost while it waits", in: LEVELS, file: "pick-in-levels.js", from: "const at = to && !to.closest('[hidden]') ? to : back;", to: "const at = to;", test: "on a phone the focus waits" },
  { name: "a value with no level loses its words", in: LEVELS, file: "pick-in-levels.js", from: "else if (value && !known.has(value)) known.set(value, [way?.textContent ?? '', last?.textContent || value]);", to: "else if (value && !known.has(value)) known.set(value, ['', value]);", test: "a value whose level" },
  { name: "read only opens", in: LEVELS, file: "pick-in-levels.js", from: "!input.matches(':disabled') && !input.readOnly", to: "!input.matches(':disabled')", test: "off, read only" },
  { name: "a fieldset that goes off leaves it open", in: LEVELS, file: "pick-in-levels.js", from: "see(set, ['disabled'])", to: "0", test: "off, read only" },
  { name: "the app says no and the level opens", in: LEVELS, file: "pick-in-levels.js", from: "  if (!yes) {", to: "  if (false) {", test: "the app says no" },
  { name: "the app says no and it is taken", in: LEVELS, file: "pick-in-levels.js", from: "  if (!does) return;\n", to: "", test: "the app says no" },
  { name: "a held key goes in as far as it can", in: LEVELS, file: "pick-in-levels.js", from: "if (pressing && !e.repeat) held = false; else if (pressing && held) return e.preventDefault();", to: "held = false;", test: "a key that is held" },
  { name: "a held key opens it again", in: LEVELS, file: "pick-in-levels.js", from: "else held = named(el, 'box').contains(e.target); return;", to: "return;", test: "a key that is held" },
  { name: "levels drawn again lose the focus", in: LEVELS, file: "pick-in-levels.js", from: "if (state.on && isOpen(box) && nowhere(root) && (!state.item.isConnected || state.item.closest('[hidden]'))) return", to: "if (false) return", test: "the app draws the levels again" },
  { name: "a branch that is gone is still open", in: LEVELS, file: "pick-in-levels.js", from: "if (lost >= 0) { state.way = state.way.slice(0, lost); state.waits = null; }", to: "", test: "the app draws the levels again" },
  { name: "a part drawn again hears no change", in: LEVELS, file: "pick-in-levels.js", from: "input.isConnected ? input : id && root.getElementById(id)", to: "input", test: "draws the part again" },
  { name: "moved while open it says open", in: LEVELS, file: "pick-in-levels.js", from: "state.up && !isOpen(box)", to: "false", test: "drawn again or moved" },
  { name: "from right to left the arrows stay", in: LEVELS, file: "pick-in-levels.js", from: "=== 'rtl' ? ['ArrowLeft', 'ArrowRight']", to: "=== 'rtl' ? ['ArrowRight', 'ArrowLeft']", test: "from right to left" },
  { name: "the levels do not scroll by themselves", in: LEVELS, file: "pick-in-levels.css", from: "max-height: var(--level-high, 20em); overflow: auto;", to: "", test: "many options" },
  { name: "the open branch is out of sight", in: LEVELS, file: "pick-in-levels.js", from: "one.scrollIntoView({ block: 'nearest' });", to: "0;", test: "many options" },
  { name: "a reset does not reach one outside its form", in: LEVELS, file: "pick-in-levels.js", from: "for (const el of outside(target, MINE))", to: "for (const el of [])", test: "an input outside its form" },
  { name: "the app draws the levels and the focus stays", in: LEVELS, file: "pick-in-levels.js", from: "if (open.has(el)) land(el, value); });", to: "});", test: "data-controlled" },
  { name: "a focus that a person took away comes back by itself", in: LEVELS, file: "pick-in-levels.js", from: " && (!state.item.isConnected || state.item.closest('[hidden]'))", to: "", test: "a focus that went" },
  { name: "opened again it asks a second time", in: LEVELS, file: "pick-in-levels.js", from: "late && tries.get(level)?.ends || send(el, detail)", to: "send(el, detail)", test: "closed and opened again" },
  { name: "a narrow window takes the focus away", in: LEVELS, file: "pick-in-levels.js", from: "&& el.contains(at))) land(el);", to: "&& el.contains(at))) 0;", test: "the window gets narrow" },
  { name: "a box as small as its field", in: LEVELS, file: "pick-in-levels.css", from: "min(220px, var(--hang-wide, 100vw))", to: "0px", test: "a small field" },
  { name: "no level is said", in: LEVELS, file: "pick-in-levels.js", from: "      set(option, 'aria-level', at + 1);\n", to: "", test: "axe finds nothing" },
  { name: "a tree with nothing in it", in: LEVELS, file: "pick-in-levels.js", from: "hideIt(named(el, 'list'), none && narrow);", to: "0;", test: "axe finds nothing" },
  { name: "a level has no name", in: LEVELS, file: "pick-in-levels.js", from: "give(level, 'aria-labelledby', idOf(head, root));", to: "0;", test: "axe finds nothing" },
  { name: "a link leaves the box open", in: PRODUCTS, file: "product-menu.js", from: "hide(box); return; }", to: "return; }", test: "Enter on a link" },
  { name: "with Ctrl the box closes", in: PRODUCTS, file: "product-menu.js", from: "if (!e.ctrlKey && !e.metaKey && !e.shiftKey) hide(box);", to: "hide(box);", test: "by mouse" },
  { name: "the focus does not go to the rest", in: PRODUCTS, file: "product-menu.js", from: "fold(el); first(); }", to: "fold(el); }", test: "the rest comes after" },
  { name: "the rest is there from the start", in: PRODUCTS, file: "product-menu.js", from: "if (rest.hidden === on) rest.hidden = !on;", to: "rest.hidden = false;", test: "the rest comes after" },
  { name: "the rest stays the next time", in: PRODUCTS, file: "product-menu.js", from: "if (el && whole.delete(el) && !isControlled(el)) fold(el);", to: "", test: "the rest comes after" },
  { name: "nobody sees the product of now", in: PRODUCTS, file: "product-menu.js", from: "whole.has(el) || !!rest.querySelector(NOW)", to: "whole.has(el)", test: "a product of now" },
  { name: "a held key follows a link", in: PRODUCTS, file: "product-menu.js", from: "else if (held) e.preventDefault();", to: "", test: "a key that is held" },
  { name: "the app says no and the rest shows", in: PRODUCTS, file: "product-menu.js", from: "if (go) { whole", to: "if (true) { whole", test: "the app says no" },
  { name: "with data-controlled the focus stays", in: PRODUCTS, file: "product-menu.js", from: "else if (isControlled(el)) requestAnimationFrame(first);", to: "", test: "the app says no" },
  { name: "the box has no name", in: PRODUCTS, file: "product-menu.js", from: "give(box, 'aria-label', button.getAttribute('aria-label'));", to: "0;", test: "axe finds nothing" },
  { name: "one column alone", in: PRODUCTS, file: "product-menu.css", from: "repeat(var(--products, 1), minmax(0, 1fr))", to: "minmax(0, 1fr)", test: "columns as" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `32.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
