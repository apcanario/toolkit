#!/usr/bin/env node
// Planted faults in the floating button, and in the two lists: each must make a test of ui/tests/lib-floating-button.spec.ts or lib-two-lists.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-37.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FLOAT = 'lib-floating-button', LISTS = 'lib-two-lists';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "the words never go", in: FLOAT, file: "floating-button.js", from: "if (now !== small) el.toggleAttribute('data-small', now);", to: "", test: "the words go on" },
  { name: "a finger that rests makes it small", in: FLOAT, file: "floating-button.js", from: "FAR = 8", to: "FAR = 2", test: "the words go on" },
  { name: "a little way up brings the words back", in: FLOAT, file: "floating-button.js", from: "mark - top <= FAR : top - mark > FAR", to: "mark - top <= 1 : top - mark > FAR", test: "the words go on" },
  { name: "they stay away at the top", in: FLOAT, file: "floating-button.js", from: "top > FAR && (small", to: "top >= 0 && (small ? mark - top <= FAR || top < 5 :", test: "the words go on" },
  { name: "the button gets narrow under its open menu", in: FLOAT, file: "floating-button.js", from: "if (named(el, 'button')?.getAttribute('aria-expanded') === 'true') continue;", to: "", test: "with its menu open" },
  { name: "without the attribute the words still go", in: FLOAT, file: "floating-button.js", from: "if (!el.hasAttribute('data-shrinks')) { live.delete(el); el.removeAttribute('data-small'); return; }", to: "", test: "with its menu open" },
  { name: "a box beside it counts", in: FLOAT, file: "floating-button.js", from: "scroller === document.scrollingElement || scroller.contains(el);", to: "true;", test: "beside a button" },
  { name: "the page counts for a frame", in: FLOAT, file: "floating-button.js", from: "el.dataset.in === 'frame' ? !!el.parentElement?.contains(scroller) :", to: "", test: "in a frame" },
  { name: "the library writes where the app does", in: FLOAT, file: "floating-button.js", from: " || isControlled(el)", to: "", test: "draws the state itself" },
  { name: "it stands at the foot of the window in a frame", in: FLOAT, file: "floating-button.css", from: "{ position: absolute; }", to: "{ }", test: "in a frame" },
  { name: "it goes with the page", in: FLOAT, file: "floating-button.css", from: "position: fixed;", to: "position: absolute;", test: "at the foot" },
  { name: "it lies over the bar of the page", in: FLOAT, file: "floating-button.css", from: " + var(--foot, 0px) + env", to: " + env", test: "at the foot" },
  { name: "it is on the paper", in: FLOAT, file: "floating-button.css", from: "@media print", to: "@media tv", test: "at the foot" },
  { name: "the focus is under it", in: FLOAT, file: "floating-button.css", from: "scroll-padding-block-end", to: "--none", test: "is not under it" },
  { name: "the name goes with the words", in: FLOAT, file: "floating-button.css", from: "[data-el=\"words\"]) { width: 0; }", to: "[data-el=\"words\"]) { display: none; }", test: "the words go on" },
  { name: "what was there goes to the end", in: LISTS, file: "two-lists.js", from: "if (next) next.before(item); else list.append(item);", to: "list.append(item);", test: "tick, Enter adds" },
  { name: "the focus is lost with the item", in: LISTS, file: "two-lists.js", from: "if (held) (next || items[0]).focus({ preventScroll: !!next });", to: "", test: "tick, Enter adds" },
  { name: "an empty list loses the focus", in: LISTS, file: "two-lists.js", from: "if (held) (next || items[0])", to: "if (held) (next || document.body)", test: "the last one goes" },
  { name: "nobody hears what was done", in: LISTS, file: "two-lists.js", from: "  tell(el, named(el, does), items.length);\n", to: "", test: "tick, Enter adds" },
  { name: "the form gets the old ones", in: LISTS, file: "two-lists.js", from: "if (field && field.value !== value) field.value = value;", to: "", test: "tick, Enter adds" },
  { name: "nothing says what is new", in: LISTS, file: "two-lists.js", from: "  mark(el, items);\n", to: "", test: "tick, Enter adds" },
  { name: "each item is a stop of the Tab key", in: LISTS, file: "two-lists.js", from: "set(one, 'tabindex', one === at ? 0 : -1)", to: "set(one, 'tabindex', 0)", test: "the arrows, Home" },
  { name: "a space in a word ticks", in: LISTS, file: "two-lists.js", from: "key === ' ' && !isTyping(el, e.timeStamp)", to: "key === ' '", test: "the arrows, Home" },
  { name: "Shift and an arrow tick nothing", in: LISTS, file: "two-lists.js", from: "if (e.shiftKey) { tick(el, root, [one], true); lasts.set(side, one); }", to: "", test: "many at a time" },
  { name: "the ticks of Shift begin at the wrong one", in: LISTS, file: "two-lists.js", from: "  lasts.set(side, item);\n", to: "", test: "by mouse" },
  { name: "Ctrl+A gives ticks and takes none", in: LISTS, file: "two-lists.js", from: "!free.every(isOn)", to: "true", test: "many at a time" },
  { name: "Ctrl, Shift and End tick one", in: LISTS, file: "two-lists.js", from: "seen.slice(Math.min(at, end), Math.max(at, end) + 1), true); }", to: "[item], true); }", test: "many at a time" },
  { name: "the button is off for the browser and loses the focus", in: LISTS, file: "two-lists.js", from: "set(button, 'aria-disabled', !can[name]);", to: "set(button, 'aria-disabled', !can[name]); button.disabled = !can[name];", test: "by mouse" },
  { name: "the item leaves the page as it goes up", in: LISTS, file: "two-lists.js", from: "if (up) item.after(over);", to: "if (up) over.before(item);", test: "the order by key" },
  { name: "its place is told wrong", in: LISTS, file: "two-lists.js", from: "be.indexOf(items[0]) + 1)", to: "be.indexOf(items[0]))", test: "the order by key" },
  { name: "the order changes in the first list", in: LISTS, file: "two-lists.js", from: "|| !isTo || key", to: "|| key", test: "the order by key" },
  { name: "two go past each other", in: LISTS, file: "two-lists.js", from: "if (!over || items.includes(over)) continue;", to: "if (!over) continue;", test: "go together" },
  { name: "at the top it can still go up", in: LISTS, file: "two-lists.js", from: ".some(item => !picked.includes(item));", to: ".length > 0;", test: "go together" },
  { name: "a search takes the ticks away", in: LISTS, file: "two-lists.js", from: "if (item.hidden !== off) item.hidden = off;", to: "if (item.hidden !== off) item.hidden = off; if (off) set(item, 'aria-selected', false);", test: "a search hides" },
  { name: "a search knows the accent", in: LISTS, file: "two-lists.js", from: "const text = plain(named(side, 'search')?.value ?? '');\n  for", to: "const text = (named(side, 'search')?.value ?? '').toLowerCase();\n  for", test: "a search hides" },
  { name: "a search changes the order past what is hidden", in: LISTS, file: "two-lists.js", from: " || does !== 'add' && does !== 'take' && named(to(el), 'search')?.value.trim()", to: "", test: "a search hides" },
  { name: "what came is hidden by the search", in: LISTS, file: "two-lists.js", from: " item.hidden = false; }", to: " }", test: "a search hides" },
  { name: "one that stays goes", in: LISTS, file: "two-lists.js", from: "isOff(item) ? [] : [item]", to: "[item]", test: "takes no tick" },
  { name: "Ctrl+A ticks one that stays", in: LISTS, file: "two-lists.js", from: "items.filter(item => !isOff(item) && isOn(item) !== on)", to: "items.filter(item => isOn(item) !== on)", test: "takes no tick" },
  { name: "an empty list says nothing", in: LISTS, file: "two-lists.js", from: " hideIt(named(side, 'none'), items.length > 0);", to: "", test: "the last one goes" },
  { name: "a key that is held empties the list", in: LISTS, file: "two-lists.js", from: "if (!isTo && !e.repeat)", to: "if (!isTo)", test: "that is held" },
  { name: "the app cannot say no", in: LISTS, file: "two-lists.js", from: "return go;\n  const now", to: "return true;\n  const now", test: "the app says no" },
  { name: "the reset forgets the lists", in: LISTS, file: "two-lists.js", from: "named(side, 'list').prepend(...there.map(([item]) => item));", to: "", test: "it goes with a form" },
  { name: "a search sends the form", in: LISTS, file: "two-lists.js", from: "if (key === 'Enter' && e.target.dataset.el === 'search') e.preventDefault(); return;", to: "return;", test: "it goes with a form" },
  { name: "it goes back with no button for it", in: LISTS, file: "two-lists.js", from: "if (!button || button.matches(':disabled')", to: "if (button?.matches(':disabled')", test: "with no button" },
  { name: "the lists stay beside each other on a phone", in: LISTS, file: "two-lists.css", from: "@container (max-width: 560px)", to: "@container (max-width: 60px)", test: "beside each other" },
  { name: "the list grows and does not scroll", in: LISTS, file: "two-lists.css", from: "height: var(--lists-high);", to: "", test: "beside each other" },
  { name: "an app that draws again gets each two times", in: LISTS, file: "two-lists.js", from: "if (!redrawn(el, item, id, root, held, now => name ? named(now, name) : all(now, ITEM).find(one => valueOf(one) === goal))) return go;", to: "return go;", test: "draws the lists again" },
  { name: "the focus is lost when the app draws again", in: LISTS, file: "two-lists.js", from: "root, held, now => name", to: "root, false, now => name", test: "draws the lists again" },
  { name: "nobody hears it when the app draws again", in: LISTS, file: "two-lists.js", from: "if (go && now && !isControlled(now)) drawn(now);", to: "", test: "draws all of it again" },
  { name: "a form that is off can be ticked", in: LISTS, file: "two-lists.js", from: " || el.closest('fieldset:disabled')", to: "", test: "a form that is off" },
  { name: "a button that is off has a key that works", in: LISTS, file: "two-lists.js", from: "button.matches(':disabled') || ", to: "", test: "a form that is off" },
  { name: "one that comes late is not searched", in: LISTS, file: "two-lists.js", from: "if (!places.has(item) && !plain(textOf(item)).includes(text)) item.hidden = true;", to: ";", test: "one that comes while" },
  { name: "the reset forgets the ticks", in: LISTS, file: "two-lists.js", from: "set(item, 'aria-selected', on); named", to: "set(item, 'aria-selected', false); named", test: "it goes with a form" },
  { name: "one that stays loses the focus when the app draws again", in: LISTS, file: "two-lists.js", from: "detail, at?.matches?.(ITEM) && valueOf(held ? next || items[0] : at), now", to: "detail, held && valueOf(next || items[0]), now", test: "draws the lists again" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `37.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
