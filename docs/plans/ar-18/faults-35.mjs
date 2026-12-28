#!/usr/bin/env node
// Planted faults in the comments, and in the large picture: each must make a test of ui/tests/lib-comments.spec.ts or lib-large-picture.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-35.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TALK = "lib-comments", LARGE = "lib-large-picture";
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "the words go before they are written", in: TALK, file: "comments.js", from: "if (detail.until) works(form, 'work');\n  after(", to: "field.value = '';\n  after(", test: "a write that takes time" },
  { name: "it is sent two times", in: TALK, file: "comments.js", from: "  if (busy.has(form)) return;\n", to: "", test: "a write that takes time" },
  { name: "spaces go out", in: TALK, file: "comments.js", from: "  if (!text) { if (!isControlled(el)) field.value = ''; field.reportValidity(); return; }\n", to: "", test: "spaces alone" },
  { name: "false is a good end", in: TALK, file: "comments.js", from: "done(v !== false, v)", to: "done(true, v)", test: "a write that fails" },
  { name: "the fault stays under new words", in: TALK, file: "comments.js", from: "if (form && form.dataset.is === 'failed') form.removeAttribute('data-is');", to: "", test: "a write that fails" },
  { name: "the line of a comment hides that of its field", in: TALK, file: "comments.js", from: "if (named(comment, 'said')?.parentElement === comment) say", to: "if (named(comment, 'said')) say", test: "a write that fails" },
  { name: "the focus stays in the field", in: TALK, file: "comments.js", from: "    if (focus && now) now.focus();\n", to: "", test: "all by key" },
  { name: "it takes the focus from a person who went on", in: TALK, file: "comments.js", from: "if (focus && now) now.focus();", to: "if (now) now.focus();", test: "went on to another place" },
  { name: "the button does not get the focus back", in: TALK, file: "comments.js", from: "  if (focus) (named(comment, 'acts').hidden", to: "if (false) (named(comment, 'acts').hidden", test: "Escape closes" },
  { name: "Escape takes words away", in: TALK, file: "comments.js", from: "if (isSame(form) && !busy.has(form)) leave", to: "if (true) leave", test: "Escape closes" },
  { name: "Escape goes on to the dialog", in: TALK, file: "comments.js", from: "  e.preventDefault(); e.stopImmediatePropagation();\n  if (isSame", to: "  if (isSame", test: "Escape closes" },
  { name: "two fields for one answer", in: TALK, file: "comments.js", from: "if (there) return fieldOf(there).focus();", to: "if (false) return;", test: "Escape closes" },
  { name: "the same words are written again", in: TALK, file: "comments.js", from: "if (kind === 'change' && isSame(form)) return leave(form, holds(form));", to: "", test: "words that did not change" },
  { name: "nobody sees that it was changed", in: TALK, file: "comments.js", from: "hideIt(named(now, 'edited'), false);", to: "", test: "all by key" },
  { name: "an answer stands last of all", in: TALK, file: "comments.js", from: "(top ? listOf(top) : named(el, 'list'))", to: "named(el, 'list')", test: "all by key" },
  { name: "answers in answers", in: TALK, file: "comments.js", from: "return entry.parentElement.closest(ENTRY) ?? entry;", to: "return entry;", test: "an answer to an answer" },
  { name: "an answer has the heading of a comment", in: TALK, file: "comments.js", from: "set(named(comment, 'by'), 'aria-level'", to: "void (named(comment, 'by'), 'aria-level'", test: "an answer to an answer" },
  { name: "answers go with their comment", in: TALK, file: "comments.js", from: "if (entriesIn(listOf(entry)).length) {", to: "if (false) {", test: "leaves a line" },
  { name: "the empty line stays for ever", in: TALK, file: "comments.js", from: "if (!next && over && named(over, 'comment').hasAttribute('data-gone'))", to: "if (false)", test: "leaves a line" },
  { name: "the focus is lost with the comment", in: TALK, file: "comments.js", from: "  (to ?? el).focus();", to: "", test: "all by key" },
  { name: "it goes before it is gone", in: TALK, file: "comments.js", from: "if (good && now) gone", to: "if (now) gone", test: "does not go" },
  { name: "an empty list says nothing", in: TALK, file: "comments.js", from: "hideIt(named(el, 'none'), !!el.querySelector(ENTRY));", to: "", test: "none is there" },
  { name: "an empty list of answers is there", in: TALK, file: "comments.js", from: "hideIt(listOf(entry), !entriesIn(listOf(entry)).length)", to: "0", test: "does not go" },
  { name: "there are two of the new one", in: TALK, file: "comments.js", from: "const known = typeof value === 'string' || typeof value === 'number' ? value : null, there = known !== null && byValue(el, known);", to: "const known = value, there = null;", test: "draws the new one itself" },
  { name: "words are HTML", in: TALK, file: "comments.js", from: "named(comment, 'words').textContent = text;\n  if (top)", to: "named(comment, 'words').innerHTML = text;\n  if (top)", test: "never as HTML" },
  { name: "nobody hears whom one answers", in: TALK, file: "comments.js", from: "`${idOf(answer, root)} ${idOf(nameOf(comment), root)}`", to: "idOf(answer, root)", test: "all by key" },
  { name: "nobody hears which words go", in: TALK, file: "comments.js", from: "give(button, 'aria-describedby', idOf(words, root))", to: "0", test: "a screen reader hears" },
  { name: "Ctrl and Enter do nothing", in: TALK, file: "comments.js", from: "      if (!e.repeat) form.requestSubmit();\n", to: "", test: "all by key" },
  { name: "it opens though the app said no", in: TALK, file: "comments.js", from: "if (!from || !send(el,", to: "if (!from || !(send(el, { does: 'open', form: kind, value: comment.dataset.value }), 1) || 0 && !send(el,", test: "the app says no" },
  { name: "on a phone the step in is as large", in: TALK, file: "comments.css", from: "margin-inline-start: 24px;", to: "margin-inline-start: var(--comments-in);", test: "one step further in" },
  { name: "it goes further than its edge", in: LARGE, file: "large-picture.js", from: "v.x = between(-farX, v.x, farX); v.y = between(-farY, v.y, farY);", to: "", test: "no further than its own edge" },
  { name: "the map is always there", in: LARGE, file: "large-picture.js", from: "hideIt(map, !farX && !farY);", to: "hideIt(map, false);", test: "no further than its own edge" },
  { name: "the map shows the other side", in: LARGE, file: "large-picture.js", from: "(farX - v.x) / (wide * v.zoom)", to: "(farX + v.x) / (wide * v.zoom)", test: "no further than its own edge" },
  { name: "on its side it does not fit", in: LARGE, file: "large-picture.js", from: "if (side) set(stage, 'data-side', '');", to: "if (false) ;", test: "all by key" },
  { name: "a turn loses the place", in: LARGE, file: "large-picture.js", from: "x: by > 0 ? -v.y : v.y, y: by > 0 ? v.x : -v.x", to: "x: 0, y: 0", test: "in the middle stays" },
  { name: "it stays turned and near", in: LARGE, file: "large-picture.js", from: "{ item, zoom: 1, turn: 0, x: 0, y: 0, small: false }", to: "{ item, small: false }", test: "all by key" },
  { name: "the size is not heard", in: LARGE, file: "large-picture.js", from: "  if (says) tell(el, 'size', { n: Math.round(to * 100) });\n", to: "", test: "all by key" },
  { name: "the next one is not heard", in: LARGE, file: "large-picture.js", from: "  tell(el, 'picture', { name: nameOf(to), n: items.indexOf(to) + 1, all: items.length });\n", to: "", test: "all by key" },
  { name: "the arrows go on when it is near", in: LARGE, file: "large-picture.js", from: "if ('moves' in stage.dataset) return () => move", to: "if (false) return () => move", test: "all by key" },
  { name: "after the last one comes the first", in: LARGE, file: "large-picture.js", from: "items[between(0, n, items.length - 1)]", to: "items[(n + items.length) % items.length]", test: "has none before it" },
  { name: "no end for the buttons", in: LARGE, file: "large-picture.js", from: "if (button) set(button, 'aria-disabled', off);", to: "", test: "Tab stays in it" },
  { name: "the wheel goes to the page", in: LARGE, file: "large-picture.js", from: "e.preventDefault(); const { x, y } = spot(e);", to: "const { x, y } = spot(e);", test: "by mouse" },
  { name: "it comes nearer in the middle alone", in: LARGE, file: "large-picture.js", from: "v.x = x - (x - v.x) * by;", to: "v.x *= by;", test: "by mouse" },
  { name: "a press takes the focus", in: LARGE, file: "large-picture.js", from: "mousedown(e) { if (", to: "mousedown(e) { if (false && ", test: "by mouse" },
  { name: "two presses do nothing", in: LARGE, file: "large-picture.js", from: "last = { ...at, time: e.timeStamp };", to: "last = null;", test: "by mouse" },
  { name: "two fingers do not come nearer", in: LARGE, file: "large-picture.js", from: "viewOf(el).zoom * next.far / two.far", to: "viewOf(el).zoom", test: "by finger" },
  { name: "a wipe up brings the next one", in: LARGE, file: "large-picture.js", from: " && Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)", to: "", test: "by finger" },
  { name: "a drag of a near one brings the next one", in: LARGE, file: "large-picture.js", from: "if (!('moves' in stage.dataset) && e.pointerType", to: "if (e.pointerType", test: "by finger" },
  { name: "the wipe does not turn round", in: LARGE, file: "large-picture.js", from: "step(el, x < 0 !== isRtl(stage) ? 1 : -1)", to: "step(el, x < 0 ? 1 : -1)", test: "from right to left" },
  { name: "the arrows do not turn round", in: LARGE, file: "large-picture.js", from: "const stage = named(el, 'stage'), next = isRtl(stage) ? -1 : 1", to: "const stage = named(el, 'stage'), next = 1", test: "from right to left" },
  { name: "no small one in its place", in: LARGE, file: "large-picture.js", from: "else if (!v.small && small) {", to: "else if (false) {", test: "a file that does not come" },
  { name: "the small one hides the fault", in: LARGE, file: "large-picture.js", from: "v.small ? 'failed' : 'done'", to: "'done'", test: "a file that does not come" },
  { name: "a broken picture is there", in: LARGE, file: "large-picture.js", from: "hideIt(e.target, true); }", to: "}", test: "neither file comes" },
  { name: "the broken one hides the next", in: LARGE, file: "large-picture.js", from: "  hideIt(picture, false);\n", to: "", test: "neither file comes" },
  { name: "nobody knows that it is on its way", in: LARGE, file: "large-picture.js", from: "  set(el, 'data-is', 'work');\n", to: "", test: "a file that takes time" },
  { name: "the old one is seen under the new words", in: LARGE, file: "large-picture.css", from: "[data-part=\"large-picture\"][data-is=\"work\"] [data-el=\"picture\"] { visibility: hidden; }", to: "", test: "a file that takes time" },
  { name: "a held key closes it again", in: LARGE, file: "large-picture.js", from: "if (e.repeat && e.key === 'Enter') return e.preventDefault();", to: "", test: "a key that is held" },
  { name: "Ctrl opens it here", in: LARGE, file: "large-picture.js", from: "if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;\n", to: "\n", test: "with Ctrl" },
  { name: "buttons for one picture alone", in: LARGE, file: "large-picture.js", from: "hideIt(named(el, name), items.length < 2);", to: "hideIt(named(el, name), false);", test: "one picture alone" },
  { name: "the name of the app is not used", in: LARGE, file: "large-picture.js", from: "item.dataset.name ?? ", to: "", test: "one picture alone" },
  { name: "the focus goes to the first one", in: LARGE, file: "large-picture.js", from: "item.focus();\n", to: "0;\n", test: "all by key" },
  { name: "it opens though the app said no", in: LARGE, file: "large-picture.js", from: "if (!send(el, { open: true, value: item.href, item })) return;", to: "send(el, { open: true, value: item.href, item });", test: "the app says no" },
  { name: "a shadow root says that nobody has the focus", in: TALK, file: "comments.js", from: "const { activeElement: at, body } = el.ownerDocument;", to: "const { activeElement: at } = el.getRootNode(), body = null;", test: "in a shadow root too" },
  { name: "one that was drawn again is not found", in: TALK, file: "comments.js", from: "comment.isConnected ? comment : byValue(el, value)", to: "comment", test: "draws the list again" },
  { name: "an answer with no thread is a comment", in: TALK, file: "comments.js", from: "(!comment || top) && come", to: "come", test: "whose comment went" },
  { name: "an answer that closes shows the old words", in: TALK, file: "comments.js", from: "if (kind === 'change') { hideIt(named(comment, 'words'), false);", to: "{ hideIt(named(comment, 'words'), false);", test: "the change beside it" },
  { name: "new words go with the comment", in: TALK, file: "comments.js", from: "  if (open) return fieldOf(open).focus();\n", to: "", test: "with new words in a field" },
  { name: "Escape in the first field goes to the dialog", in: TALK, file: "comments.js", from: "!commentOf(form) && isSame(form)", to: "!commentOf(form)", test: "in the first field" },
  { name: "Ctrl and Enter send from a button", in: TALK, file: "comments.js", from: "!form || e.target !== fieldOf(form)", to: "!form", test: "from the field alone" },
  { name: "a held key writes lines", in: TALK, file: "comments.js", from: "if (e.key === 'Enter' && e.repeat && fresh.has(form)) return e.preventDefault();", to: "", test: "from the field alone" },
  { name: "a button of the app is on again", in: TALK, file: "comments.js", from: ".filter(button => !isOff(button))", to: "", test: "that the app has off" },
  { name: "controlled, and typing takes the fault away", in: TALK, file: "comments.js", from: "el && !isControlled(el) && e.target", to: "el && e.target", test: "with data-controlled the fields" },
  { name: "a list that is drawn again loses the place", in: LARGE, file: "large-picture.js", from: "?? was; return v.item;", to: "?? was; return was;", test: "draws the small ones again" },
  { name: "the old one opens and is not there", in: LARGE, file: "large-picture.js", from: "const now = drawnAgain(el, root)", to: "const now = el", test: "draws all of it again" },
  { name: "controlled, and nobody knows that it did not come", in: LARGE, file: "large-picture.js", from: "hideIt(named(said, name), el.dataset.is !== is)", to: "0", test: "with data-controlled what is on its way" },
  { name: "Caps Lock turns the turn", in: LARGE, file: "large-picture.js", from: "r: () => turn(el, e.shiftKey ? -90 : 90)", to: "r: () => turn(el, 90)", test: "with data-controlled what is on its way" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `35.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
