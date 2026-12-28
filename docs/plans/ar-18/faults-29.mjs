#!/usr/bin/env node
// Planted faults in several notes, and in the grey forms: each must make a test of ui/tests/lib-several-notes.spec.ts or lib-grey-forms.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-29.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const NOTES = 'lib-several-notes', GREY = 'lib-grey-forms', JS = 'several-notes.js', CSS = 'several-notes.css', FORMS = 'grey-forms.js';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: 'a new note takes the place of the last one', in: NOTES, file: JS, from: '  // over the others:', to: '  for (const old of openOf(el)) old.hidden = true;\n  // over the others:', test: 'keeps its own way back, in the document' },
  { name: 'no empty one is left for the next', in: NOTES, file: JS, from: 'if (empty.length === 1)', to: 'if (false)', test: 'no Undo gets lost' },
  { name: 'a closed note is used again', in: NOTES, file: JS, from: '  spent.add(note);\n', to: '', test: 'gone for good' },
  { name: 'closed notes pile up', in: NOTES, file: JS, from: '  note.remove();\n', to: '', test: 'gone for good' },
  { name: 'Enter that is held closes all', in: NOTES, file: JS, from: 'else if (held) return e.preventDefault();', to: '', test: 'a key that is held closes' },
  { name: 'Enter that is held presses the page', in: NOTES, file: JS, from: 'else if (held) return', to: 'else if (held && inside) return', test: 'held on the last note' },
  { name: 'a list that a finger scrolled goes to its top', in: NOTES, file: JS, from: '|| el.hasAttribute(OPEN) && list.scrollTop > 0', to: '', test: 'a finger scrolled' },
  { name: 'a late call out of the page breaks', in: NOTES, file: JS, from: 'el && !el.isConnected', to: 'false', test: 'out of the page' },
  { name: 'a long list moves under the mouse', in: NOTES, file: JS, from: 'list.scrollTop = isHeld(el)', to: 'if (!isHeld(el)) list.scrollTop = isHeld(el)', test: 'a long list' },
  { name: 'a finger holds what is not there any more', in: NOTES, file: JS, from: '{ back: null, pressed: 0 }', to: '{ back: null }', test: 'from under a finger' },
  { name: 'a section out of the page asks the app', in: NOTES, file: JS, from: '!el.isConnected || !send', to: '!send', test: 'out of the page' },
  { name: 'the key takes a letter from a field', in: NOTES, file: JS, from: 'e.key.length === 1 &&', to: 'false &&', test: 'out of the page' },
  { name: 'one with a way back goes after its time', in: NOTES, file: JS, from: 'if (!canGoBack(note) && !timers.has(note))', to: 'if (!timers.has(note))', test: 'no Undo gets lost' },
  { name: 'each Undo brings back the last thing', in: NOTES, file: JS, from: 'value: facts.get(note)?.value, note }', to: 'value: facts.get(openOf(el)[0])?.value, note }', test: 'keeps its own way back, in the document' },
  { name: 'a copy has the ids of the first one', in: NOTES, file: JS, from: "old.removeAttribute('id');", to: '', test: 'no Undo gets lost' },
  { name: 'the older ones are away and nothing says it', in: NOTES, file: JS, from: 'hideIt(rest, !away && !on);', to: 'hideIt(rest, true);', test: 'no Undo gets lost' },
  { name: 'the button for the rest opens nothing', in: NOTES, file: JS, from: 'el.toggleAttribute(OPEN, on); draw(el, true);', to: '', test: 'no Undo gets lost' },
  { name: 'the next time they come all are open', in: NOTES, file: JS, from: 'if (notes.length <= most) el.removeAttribute(OPEN);', to: '', test: 'no Undo gets lost' },
  { name: 'the box is higher than the window', in: NOTES, file: CSS, from: 'max-height: calc(100dvh - var(--foot, 0px) - 48px);', to: '', test: 'all of them open' },
  { name: 'the list does not scroll', in: NOTES, file: CSS, from: 'overflow-y: auto;', to: 'overflow-y: hidden; flex-shrink: 0;', test: 'all of them open' },
  { name: 'one with no way back stays for ever', in: NOTES, file: JS, from: 'if (time && !held)', to: 'if (false)', test: 'goes after its time' },
  { name: '0 is no time at all', in: NOTES, file: JS, from: 'if (time && !held)', to: 'if (!held)', test: 'goes after its time' },
  { name: 'the time runs under the mouse', in: NOTES, file: JS, from: "|| !finger && box.matches(':hover')", to: '', test: 'while the mouse or the focus' },
  { name: 'the time runs with the focus in it', in: NOTES, file: JS, from: '|| box.contains(rootOf(el).activeElement) ', to: '', test: 'while the mouse or the focus' },
  { name: 'one folds under the mouse', in: NOTES, file: JS, from: '(fold || !held || note.hasAttribute(FOLDED))', to: 'true', test: 'while the mouse or the focus' },
  { name: 'the newest comes under the others', in: NOTES, file: JS, from: 'if (list.firstElementChild !== one) list.prepend(one);', to: 'list.append(one);', test: 'keeps its own way back, in the document' },
  { name: 'when the mouse goes nothing goes on', in: NOTES, file: JS, from: 'pointerover(e, root) { finger = e.pointerType === \'touch\'; each(root, el => draw(el)); },', to: '', test: 'while the mouse or the focus' },
  { name: 'when the focus goes nothing goes on', in: NOTES, file: JS, from: 'focusout(e) {', to: 'none(e) {', test: 'while the mouse or the focus' },
  { name: 'a finger holds nothing', in: NOTES, file: JS, from: 'world.pressed = -1;', to: '', test: 'a finger' },
  { name: 'it goes before the click of a tap', in: NOTES, file: JS, from: 'LIFT = 400', to: 'LIFT = 0', test: 'a finger' },
  { name: 'after a tap it is held for ever', in: NOTES, file: JS, from: '|| !finger && box', to: '|| box', test: 'a finger' },
  { name: 'a double click closes two', in: NOTES, file: JS, from: 'if (world.closed) return;', to: '', test: 'a double click' },
  { name: 'after a double click nothing closes', in: NOTES, file: JS, from: 'if (e.detail < 2) world.closed = false;', to: '', test: 'a double click' },
  { name: 'F8 does nothing', in: NOTES, file: JS, from: 'else firstOf(openOf(el)[0])?.focus();', to: '', test: 'by key: F8' },
  { name: 'F8 does not go back', in: NOTES, file: JS, from: 'if (named(el, \'box\').contains(root.activeElement)) goBack(el); else ', to: '', test: 'by key: F8' },
  { name: 'by key the focus is lost with its note', in: NOTES, file: JS, from: 'if (button) button.focus({ preventScroll: true });', to: 'if (button) 0;', test: 'by key: F8' },
  { name: 'after the last one the focus is lost', in: NOTES, file: JS, from: 'worldOf(el).back = e.relatedTarget;', to: '0;', test: 'by key: F8' },
  { name: 'a note takes the focus', in: NOTES, file: JS, from: '  tell(el, text);\n', to: '  tell(el, text); firstOf(one).focus();\n', test: 'by key: F8' },
  { name: 'Escape closes one', in: NOTES, file: JS, from: "e.preventDefault(); goBack(inside);", to: "e.preventDefault(); leave(inside, e.target.closest('[data-el=\"note\"]'), 'close');", test: 'Escape goes back' },
  { name: 'with Ctrl the key is ours too', in: NOTES, file: JS, from: 'e.defaultPrevented || e.ctrlKey ||', to: 'e.defaultPrevented ||', test: 'Escape goes back' },
  { name: 'by mouse the focus goes on to the next note', in: NOTES, file: JS, from: 'world.byKey = !e.detail;', to: '', test: 'by mouse the focus' },
  { name: 'after an Undo that took time the focus holds the others', in: NOTES, file: JS, from: 'putAway(el, one, worldOf(el).byKey)', to: 'putAway(el, one, true)', test: 'the app says no' },
  { name: 'what opened it does not get the focus', in: NOTES, file: JS, from: '[worldOf(el).back, opener]', to: '[worldOf(el).back]', test: 'by mouse the focus' },
  { name: 'of two that come at once one is heard', in: NOTES, file: JS, from: 'world.words.push(text);', to: 'world.words = [text];', test: 'what is heard' },
  { name: 'the same words are not heard again', in: NOTES, file: JS, from: "  write(told, '');\n", to: '', test: 'what is heard' },
  { name: 'old news stay in the page', in: NOTES, file: JS, from: "if (!worldOf(el).tell) write(named(el, 'told'), '');", to: '', test: 'what is heard' },
  { name: 'an Undo does not say of what', in: NOTES, file: JS, from: "give(named(one, name), 'aria-describedby', idOf(words, root));", to: '0;', test: 'what is heard' },
  { name: 'a no of the app counts for nothing', in: NOTES, file: JS, from: "note.hidden || !send(el, { open: false, why, value: facts.get(note)?.value, note })", to: "note.hidden || (send(el, { open: false, why, value: facts.get(note)?.value, note }), false)", test: 'the app says no' },
  { name: 'a note comes all the same', in: NOTES, file: JS, from: '|| !send(el, { open: true, text, value })', to: '|| (send(el, { open: true, text, value }), false)', test: 'the app says no' },
  { name: 'data-most counts for nothing', in: NOTES, file: JS, from: '+el.dataset.most >= 1 ? +el.dataset.most : MOST', to: 'MOST', test: 'data-most' },
  { name: 'an Undo that does nothing', in: NOTES, file: JS, from: "hideIt(named(one, 'action'), !action);", to: '', test: 'data-most' },
  { name: 'an opener that is off opens', in: NOTES, file: JS, from: 'opener && !isOff(opener) &&', to: 'opener &&', test: 'data-most' },
  { name: 'the grey stays with the data', in: GREY, file: FORMS, from: "hideIt(own(el, 'forms'), !grey);", to: '', test: 'nothing moves, in the document' },
  { name: 'the data is seen before the word', in: GREY, file: FORMS, from: 'hideIt(content, grey);', to: 'hideIt(content, false);', test: 'waits for the word' },
  { name: 'what loads is not busy', in: GREY, file: FORMS, from: "set(content, 'aria-busy', true)", to: '0', test: 'nothing moves, in the document' },
  { name: 'it is busy for ever', in: GREY, file: FORMS, from: "else content.removeAttribute('aria-busy');", to: '', test: 'nothing moves, in the document' },
  { name: 'a grey line has no height', in: GREY, file: 'grey-forms.css', from: 'content: "\\200b";', to: '', test: 'nothing moves, in the document' },
  { name: 'the words for the ear take room', in: GREY, file: 'grey-forms.css', from: 'position: absolute; width: 1px; height: 1px;', to: '', test: 'nothing moves, in the document' },
  { name: 'a short wait is grey for a moment', in: GREY, file: 'grey-forms.css', from: '{ visibility: hidden; }', to: '{ }', test: 'a wait that begins later' },
  { name: 'the room comes with the grey', in: GREY, file: 'grey-forms.css', from: '{ visibility: hidden; }', to: '{ display: none; }', test: 'a wait that begins later' },
  { name: 'the grey never comes', in: GREY, file: FORMS, from: 'if (!isControlled(el)) el.removeAttribute(EARLY);', to: '', test: 'a wait that begins later' },
  { name: 'old rows go away for the grey', in: GREY, file: FORMS, from: "is === 'work' && isEmpty(content)", to: "is === 'work'", test: 'what stands there stays' },
  { name: 'it asks again if the place is empty', in: GREY, file: FORMS, from: 'const { grey } = worlds.get(el);', to: "const grey = is === 'work' && isEmpty(content);", test: 'waits for the word' },
  { name: 'nothing is said', in: GREY, file: FORMS, from: "if (own(el, 'said')) say(el, LATE);", to: '', test: 'a bad end' },
  { name: 'it writes on the lines of another one', in: GREY, file: FORMS, from: "if (own(el, 'said')) say(el, LATE);", to: 'say(el, LATE);', test: 'goes on, without words' },
  { name: 'the words of a component in it are hidden', in: GREY, file: 'grey-forms.css', from: '> [data-el="said"] > :is(', to: ':is(', test: 'goes on, with words' },
  { name: 'the timer of one that is gone goes on', in: GREY, file: FORMS, from: 'gone(el) { end(worlds.get(el)); worlds.delete(el); },', to: '', test: 'taken out of the page' },
  { name: 'data-after counts for nothing', in: GREY, file: FORMS, from: '+(el.dataset.after ?? AFTER)', to: 'AFTER', test: 'data-after' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `29.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
