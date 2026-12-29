#!/usr/bin/env node
// Planted faults in a name with @, and in the foot bar: each must make a test of ui/tests/lib-at-name.spec.ts or lib-foot-bar.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-39.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const NAME = 'lib-at-name', FOOT = 'lib-foot-bar';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "a sign in a word opens the list", in: NAME, file: "at-name.js", from: "!at || BEFORE.test(text[at - 1])", to: "true", test: "what is no name" },
  { name: "a sign with a space after it is a name", in: NAME, file: "at-name.js", from: "/^\\s/.test(text) || isDone(el, list, text)", to: "isDone(el, list, text)", test: "the app finds the names" },
  { name: "a name that is done opens the list again", in: NAME, file: "at-name.js", from: "/^\\s/.test(text) || isDone(el, list, text)", to: "/^\\s/.test(text)", test: "Mill Bakery" },
  { name: "Mill hides Mill Bakery", in: NAME, file: "at-name.js", from: " && (picked || !optionsOf(list).some(option => wordsOf(option).toLowerCase().startsWith(text.toLowerCase())))", to: "", test: "Mill Bakery" },
  { name: "a picked Mill comes back", in: NAME, file: "at-name.js", from: "(picked || !optionsOf", to: "(!optionsOf", test: "Mill Bakery" },
  { name: "the shortest name wins", in: NAME, file: "at-name.js", from: "b.words.length - a.words.length", to: "a.words.length - b.words.length", test: "Mill Bakery" },
  { name: "a piece of a word counts as a name", in: NAME, file: "at-name.js", from: " && !LETTER.test(text[i + 1 + words.length] ?? '')", to: "", test: "a name counts while" },
  { name: "capitals count", in: NAME, file: "at-name.js", from: "text.slice(i + 1, i + 1 + words.length).toLowerCase() === words.toLowerCase()", to: "text.slice(i + 1, i + 1 + words.length) === words", test: "a name counts while" },
  { name: "two values for one who is named two times", in: NAME, file: "at-name.js", from: "[...new Set([...namesIn(el).map(one => one.value), ...kept])]", to: "[...namesIn(el).map(one => one.value), ...kept]", test: "a name counts while" },
  { name: "a typed name of two is one of them", in: NAME, file: "at-name.js", from: "(one.values.size === 1 ? [...one.values][0] : '')", to: "[...one.values][0]", test: "two with one name" },
  { name: "the one that was picked is not kept", in: NAME, file: "at-name.js", from: "known.picked = value; else", to: "known.picked = ''; else", test: "two with one name" },
  { name: "the second word is not searched", in: NAME, file: "at-name.js", from: "plainOf(option).includes(word)", to: "plain(wordsOf(option)).includes(word)", test: "two signs" },
  { name: "a sentence looks in all that a list says", in: NAME, file: "at-name.js", from: "/\\s/.test(text) ? plain(wordsOf(option)).startsWith(plain(text) + (/\\s$/.test(text) ? ' ' : '')) : ", to: "", test: "what is no name" },
  { name: "a sentence keeps the list open", in: NAME, file: "at-name.js", from: "  if (!count && !busy && /\\s/.test(now.text)) return close(el);\n", to: "", test: "what is no name" },
  { name: "both lists show", in: NAME, file: "at-name.js", from: "hideIt(one, one !== list || !count)", to: "hideIt(one, !count)", test: "two signs" },
  { name: "the first one is not marked", in: NAME, file: "at-name.js", from: "?? free[0] ?? null)", to: "?? null)", test: "two signs" },
  { name: "the first of the list is marked and not the best", in: NAME, file: "at-name.js", from: "free.find(option => plain(wordsOf(option)).startsWith(begins)) ?? ", to: "", test: "by key, in the document" },
  { name: "one that is off is marked", in: NAME, file: "at-name.js", from: "!option.hidden && !isOff(option)", to: "!option.hidden", test: "by press" },
  { name: "one that is off is taken", in: NAME, file: "at-name.js", from: "!option || isOff(option) ||", to: "!option ||", test: "by press" },
  { name: "the arrows stop at the end", in: NAME, file: "at-name.js", from: "free[(at + (key === 'ArrowDown' ? 1 : -1) + free.length) % free.length]", to: "free[Math.max(0, Math.min(free.length - 1, at + (key === 'ArrowDown' ? 1 : -1)))]", test: "by key, in the document" },
  { name: "Escape is forgotten with the next letter", in: NAME, file: "at-name.js", from: "() => { w.no = naming(el)?.from; close(el); }", to: "() => close(el)", test: "Tab takes" },
  { name: "Escape is for each sign from then on", in: NAME, file: "at-name.js", from: "  if (now?.from !== w.no) w.no = undefined;", to: "  ;", test: "Tab takes" },
  { name: "Shift and Tab take a name", in: NAME, file: "at-name.js", from: "!free.length || e.shiftKey", to: "!free.length", test: "Tab takes" },
  { name: "the chat hears the Enter", in: NAME, file: "at-name.js", from: "  e.preventDefault(); e.stopImmediatePropagation();\n}\n/** The Enter", to: "  e.preventDefault();\n}\n/** The Enter", test: "a chat that sends" },
  { name: "the chat hears the Enter that is held", in: NAME, file: "at-name.js", from: "if (key === 'Enter') hold(worldOf(el).root);", to: "", test: "a chat that sends" },
  { name: "a name wipes out what one can take back", in: NAME, file: "at-name.js", from: "!document.execCommand('insertText', false, piece + space)", to: "true", test: "one Ctrl Z" },
  { name: "a space is doubled", in: NAME, file: "at-name.js", from: "/^[\\s.,;:!?)\\]}]/.test(text.slice(to)) ? '' : ' '", to: "' '", test: "in the middle of a text" },
  { name: "the letters after the point stay", in: NAME, file: "at-name.js", from: "? rest.length : 0)", to: "? 0 : 0)", test: "in the middle of a text" },
  { name: "a word after the point is swallowed", in: NAME, file: "at-name.js", from: "rest && now.text && plain(words).startsWith(plain(now.text + rest))", to: "rest", test: "in the middle of a text" },
  { name: "the list stays when one goes away in the text", in: NAME, file: "at-name.js", from: "&& isOpen(boxOf(el))) follow(el); },\n    // the focus", to: "&& 0) follow(el); },\n    // the focus", test: "the list hangs on" },
  { name: "the list stays when one leaves the field", in: NAME, file: "at-name.js", from: "if (el && !boxOf(el).contains(e.relatedTarget)) close(el);", to: "", test: "the list hangs on" },
  { name: "a press takes the focus away", in: NAME, file: "at-name.js", from: "if (el && boxOf(el).contains(e.target)) e.preventDefault();", to: "", test: "by press" },
  { name: "the list jumps under the field when it gets shorter", in: NAME, file: "at-name.js", from: "{ w.side = true; set(box, 'data-side', 'over'); }", to: "{}", test: "at the foot of the window" },
  { name: "an older question is not taken back", in: NAME, file: "at-name.js", from: "clearTimeout(w.late); w.stop?.abort();", to: "clearTimeout(w.late);", test: "the app finds the names" },
  { name: "the app is asked at each letter", in: NAME, file: "at-name.js", from: "text ? REST : 0", to: "0", test: "the app finds the names" },
  { name: "what nobody has is asked again", in: NAME, file: "at-name.js", from: "if (w.dry) forget(el); else ask(el, now);", to: "ask(el, now);", test: "the app finds the names" },
  { name: "a name of an earlier list counts no more", in: NAME, file: "at-name.js", from: "  const known = knownOf(el);\n  for", to: "  const known = knownOf(el); known.clear();\n  for", test: "names that the app offered" },
  { name: "half a name is put in", in: NAME, file: "at-name.js", from: "{ w.full = text; hideIt(named(el, 'full'), false); return; }", to: "{}", test: "a name that has no room" },
  { name: "nothing says that there is no room", in: NAME, file: "at-name.js", from: "w.full = text; ", to: "", test: "a name that has no room" },
  { name: "the no of the app is not heard", in: NAME, file: "at-name.js", from: "if (!send(el, { value, words, sign: signOf(now.list), option })) return close(el);", to: "send(el, { value, words, sign: signOf(now.list), option });", test: "the app says no" },
  { name: "the list opens where one can only read", in: NAME, file: "at-name.js", from: "can(inputOf(el)) ? naming(el) : null", to: "naming(el)", test: "off and read only" },
  { name: "the value of a field that is off goes out", in: NAME, file: "at-name.js", from: "if (carrier.disabled !== input.disabled) carrier.disabled = input.disabled;", to: "", test: "off and read only" },
  { name: "a reset leaves the old names", in: NAME, file: "at-name.js", from: "{ close(el); unpick(el); carry(el); } });", to: "{ close(el); unpick(el); } });", test: "a reset, also" },
  { name: "nobody hears how many there are", in: NAME, file: "at-name.js", from: "told.textContent = words; };", to: "told.textContent = ''; };", test: "what a screen reader hears" },
  { name: "the marked one is not heard", in: NAME, file: "at-name.js", from: "  set(input, 'aria-activedescendant', idOf(option, el.getRootNode()));\n", to: "", test: "what a screen reader hears" },
  { name: "the mark stays with the field", in: NAME, file: "at-name.js", from: "if (!option) return input.removeAttribute('aria-activedescendant');", to: "if (!option) return;", test: "what a screen reader hears" },
  { name: "--foot stays when the bar is away", in: FOOT, file: "foot-bar.js", from: "if (one.home !== home || !high) leave(one);", to: "", test: "--foot is how high" },
  { name: "--foot stays when the bar is gone", in: FOOT, file: "foot-bar.js", from: "live.delete(el); leave(one);", to: "live.delete(el);", test: "--foot is how high" },
  { name: "larger letters change nothing", in: FOOT, file: "foot-bar.js", from: "sizes.observe(el); }", to: "}", test: "--foot is how high" },
  { name: "the line of the phone counts two times", in: FOOT, file: "foot-bar.js", from: " - parseFloat(getComputedStyle(el).paddingBlockEnd)", to: "", test: "the room for the line" },
  { name: "a bar in a frame moves the page", in: FOOT, file: "foot-bar.js", from: "if (/paint|layout|strict|content/.test(s.contain) ||", to: "if (", test: "in a frame" },
  { name: "--foot of the app is written over", in: FOOT, file: "foot-bar.js", from: "!one || isControlled(el)", to: "!one", test: "the app writes --foot" },
  { name: "the last row is under it", in: FOOT, file: "foot-bar.css", from: ":where(body:has(> [data-part=\"foot-bar\"])) { padding-block-end: calc(var(--foot, 0px) + env(safe-area-inset-bottom, 0px)); }\n", to: "", test: "the last row" },
  { name: "what has the focus is under it", in: FOOT, file: "foot-bar.css", from: "scroll-padding-block-end: calc(var(--foot, 0px) + env(safe-area-inset-bottom, 0px));", to: "", test: "the last row" },
  { name: "a longer word has more room", in: FOOT, file: "foot-bar.css", from: "flex: 1 1 0; min-width: 0;", to: "flex: 1 1 auto;", test: "over the whole foot" },
  { name: "the sign stays over the words where it is wide", in: FOOT, file: "foot-bar.css", from: "{ flex-direction: row; }", to: "{ }", test: "where it is wide" },
  { name: "places without an end", in: FOOT, file: "foot-bar.css", from: " max-width: var(--foot-bar-most, 220px);", to: "", test: "where it is wide" },
  { name: "it goes with the page", in: FOOT, file: "foot-bar.css", from: "position: fixed;", to: "position: absolute;", test: "over the whole foot" },
  { name: "on paper it lies over the text", in: FOOT, file: "foot-bar.css", from: "@media print { :where([data-part=\"foot-bar\"]) { display: none; }", to: "@media print { ", test: "on paper" },
  { name: "a long word goes out of its place", in: FOOT, file: "foot-bar.css", from: " max-width: 100%; overflow-wrap: anywhere; hyphens: auto;", to: " white-space: nowrap;", test: "long words" },
  { name: "a saved note loses who is named in it", in: NAME, file: "at-name.js", from: ", ...kept])]", to: "])]", test: "a saved note" },
  { name: "the values of a saved note stay with another text", in: NAME, file: "at-name.js", from: "!!w.given?.text && now.includes(w.given.text)", to: "!!w.given", test: "a saved note" },
  { name: "a letter before the first name loses who is named", in: NAME, file: "at-name.js", from: "now.slice(Math.max(0, firstSign(el, now))).trim()", to: "now.trim()", test: "a saved note whose" },
  { name: "a saved note for one of two is for nobody", in: NAME, file: "at-name.js", from: "one.picked = w.given.values.find(value => one.values.has(value)) ?? '';", to: "one.picked = '';", test: "a saved note for one" },
  { name: "who was picked stays picked after a reset", in: NAME, file: "at-name.js", from: "close(el); unpick(el); carry(el);", to: "close(el); carry(el);", test: "two with one name" },
  { name: "who was picked stays picked after the note was sent", in: NAME, file: "at-name.js", from: "if (!now) unpick(el);", to: "", test: "two with one name" },
  { name: "of two bars one that goes takes --foot along", in: FOOT, file: "foot-bar.js", from: "for (const [el, other] of live) if (other.home === home) measure(el);", to: "", test: "of two bars" },
  { name: "a floating button in a frame takes the room of the page", in: FOOT, file: "foot-bar.css", from: "[data-part=\"floating-button\"]:not([data-in])", to: "[data-part=\"floating-button\"]", test: "a floating button in a frame" },
  { name: "a box that is moved is not seen", in: FOOT, file: "foot-bar.js", from: "'translate', 'scale', 'rotate', 'perspective', ", to: "", test: "a box that is moved" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `39.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
