#!/usr/bin/env node
// Planted faults in the machine mark, and in the old notes: each must make a test of ui/tests/lib-machine-mark.spec.ts or lib-old-notes.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-36.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MARK = 'lib-machine-mark', NOTES = 'lib-old-notes';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "nobody hears that it is open", in: MARK, file: "machine-mark.js", from: "    set(button, 'aria-expanded', isOpen(box));\n", to: "", test: "by key" },
  { name: "the words are no note", in: MARK, file: "machine-mark.js", from: "    give(box, 'role', 'note');\n", to: "", test: "by key" },
  { name: "the box stays when the focus goes on", in: MARK, file: "machine-mark.js", from: "if (box && to && isOpen(box) && !box.contains(to)) box.hidePopover();", to: "", test: "words alone" },
  { name: "a press on the words closes it", in: MARK, file: "machine-mark.js", from: "if (partOf(e, PART) && e.composedPath().includes(e.relatedTarget)) return;", to: "", test: "words alone" },
  { name: "the library writes where the app does", in: MARK, file: "machine-mark.js", from: " || isControlled(box)", to: "", test: "a screen reader hears" },
  { name: "a box with no id is not opened", in: MARK, file: "machine-mark.js", from: "    give(button, 'popovertarget', idOf(box, root));\n", to: "    idOf(box, root);\n", test: "in a sentence" },
  { name: "the marks never go", in: NOTES, file: "old-notes.js", from: "for (const note of seen) note.removeAttribute(NEW);", to: "", test: "the marks stay" },
  { name: "all of them count as seen", in: NOTES, file: "old-notes.js", from: " && middle >= top && middle <= bottom", to: "", test: "one further down" },
  { name: "nobody looks while it scrolls", in: NOTES, file: "old-notes.js", from: "return box.addEventListener('scroll', now", to: "return box.addEventListener('x-scroll', now", test: "one further down" },
  { name: "the app does not hear what was seen", in: NOTES, file: "old-notes.js", from: "isOpen(box) ? { seen:", to: "false ? { seen:", test: "the marks stay" },
  { name: "the number stays the old one", in: NOTES, file: "old-notes.js", from: "  if (count) set(count,", to: "  if (false) set(count,", test: "the marks stay" },
  { name: "a new one goes to the end", in: NOTES, file: "old-notes.js", from: "list.prepend(note);", to: "list.append(note);", test: "add: on top" },
  { name: "a new one is not new", in: NOTES, file: "old-notes.js", from: "  note.setAttribute(NEW, '');\n", to: "", test: "add: on top" },
  { name: "the hour with no day", in: NOTES, file: "old-notes.js", from: "{ day: 'numeric', month: 'short', hour", to: "{ hour", test: "add: on top" },
  { name: "the list grows for ever", in: NOTES, file: "old-notes.js", from: "if (over.length) out(el, over);", to: "", test: "add: on top" },
  { name: "the list jumps when one comes", in: NOTES, file: "old-notes.js", from: "  if (list.scrollTop > 0) list.scrollTop += list.scrollHeight - before;\n", to: "", test: "moves nothing under" },
  { name: "the focus is lost with the note", in: NOTES, file: "old-notes.js", from: "if (had) (notesOf", to: "if (false) (notesOf", test: "drop" },
  { name: "the focus is lost with the list", in: NOTES, file: "old-notes.js", from: "at === list || ", to: "", test: "drop" },
  { name: "nothing says that it is empty", in: NOTES, file: "old-notes.js", from: "  hideIt(named(el, 'none'), notes.length > 0);\n", to: "", test: "drop" },
  { name: "what was taken back stays", in: NOTES, file: "old-notes.js", from: "if (one?.isConnected && !isControlled(el)) out(el, [one]);", to: "", test: "what several notes say" },
  { name: "the wrong one goes: the words alone count", in: NOTES, file: "old-notes.js", from: "k?.from === from.id && k.value === value && k.text === words", to: "named(li, 'text').textContent === words && !k", test: "what several notes say" },
  { name: "a closed one goes too", in: NOTES, file: "old-notes.js", from: " && why === 'action'", to: "", test: "what several notes say" },
  { name: "a toast with words of its own is not kept", in: NOTES, file: "old-notes.js", from: "(text ?? named(note ?? from, 'text')?.textContent)?.trim()", to: "text", test: "whose opener has no words" },
  { name: "the no of the app comes too late", in: NOTES, file: "old-notes.js", from: "queueMicrotask(() => { if (!e.defaultPrevented) takes(target, detail, root); })", to: "takes(target, detail, root)", test: "the app says no" },
  { name: "the app cannot refuse one", in: NOTES, file: "old-notes.js", from: "one = send(el, detail) ? add(", to: "one = (send(el, detail), true) ? add(", test: "the app says no" },
  { name: "the box lies over what a link opens", in: NOTES, file: "old-notes.js", from: "&& !e.shiftKey) hide(box);", to: "&& !e.shiftKey) ;", test: "a link in it" },
  { name: "a link in a tab of its own closes it", in: NOTES, file: "old-notes.js", from: "&& !e.ctrlKey ", to: "", test: "a link in it" },
  { name: "the library writes in a list of the app", in: NOTES, file: "old-notes.js", from: "if (isControlled(el) || !list || !from) return null;", to: "if (!list || !from) return null;", test: "with data-controlled" },
  { name: "the marks go in a list of the app", in: NOTES, file: "old-notes.js", from: "      if (isControlled(el)) return;\n", to: "", test: "with data-controlled" },
  { name: "the list has no name", in: NOTES, file: "old-notes.js", from: "for (const one of [box, list])", to: "for (const one of [box])", test: "what a screen reader hears" },
  { name: "the list does not scroll by key", in: NOTES, file: "old-notes.js", from: "give(list, 'tabindex', 0);", to: "list.removeAttribute('tabindex');", test: "by key" },
  { name: "the link at the foot scrolls away", in: NOTES, file: "old-notes.css", from: "overflow-y: auto; ", to: "", test: "stay in view" },
  { name: "with the view away all count as seen", in: NOTES, file: "old-notes.js", from: "  if (bottom <= top) return seen;", to: "  ", test: "takes the view away" },
  { name: "what was in view as it opened is forgotten", in: NOTES, file: "old-notes.js", from: "requestAnimationFrame(now);", to: "", test: "takes the view away" },
  { name: "the box lies over the next field", in: NOTES, file: "old-notes.js", from: "if (box && to && isOpen(box) && !box.contains(to)) box.hidePopover();", to: "", test: "goes past the box" },
  { name: "a press on the heading closes it", in: NOTES, file: "old-notes.js", from: "if (partOf(e, PART) && e.composedPath().includes(e.relatedTarget)) return;", to: "", test: "a press on the heading" },
  { name: "spaces keep it there after the Undo", in: NOTES, file: "old-notes.js", from: "!note ? last.get(from)?.get(el) :", to: "", test: "the Undo of a toast" },
  { name: "the Undo takes the one of before", in: NOTES, file: "old-notes.js", from: "last.set(from, (last.get(from) ?? new Map()).set(el, one));", to: "if (one) last.set(from, (last.get(from) ?? new Map()).set(el, one));", test: "the Undo of a toast" },
  { name: "the value of the app is not taken", in: NOTES, file: "old-notes.js", from: "value: detail.value", to: "value", test: "the value that the app gives" },
  { name: "one with no value is told", in: NOTES, file: "old-notes.js", from: ".filter(value => value !== undefined)", to: "", test: "the value that the app gives" },
  { name: "the old list alone is followed", in: NOTES, file: "old-notes.js", from: "return box.addEventListener('scroll'", to: "return named(el, 'list').addEventListener('scroll'", test: "draws again" },
  { name: "a low window leaves the list no height", in: NOTES, file: "old-notes.css", from: "min-height: 3.5em;", to: "min-height: 0;", test: "320 by 256" },
  { name: "a link leaves the box open", in: MARK, file: "machine-mark.js", from: "&& !e.shiftKey) hide(box);", to: "&& !e.shiftKey) ;", test: "a link in the box" },
  { name: "the strip stays with no mark", in: MARK, file: "machine-mark.css", from: "[data-part=\"machine-mark\"]:not([hidden])", to: "[data-part=\"machine-mark\"]", test: "a link in the box" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `36.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
