#!/usr/bin/env node
// Planted faults in the two components of AR-33 (message-list, message-field): each must make a test of ui/tests/lib-<name>.spec.ts red.
//   node docs/plans/ar-18/faults-ar33.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "the key does not go to the end", in: "lib-message-list", file: "message-list.js", from: "if (one) toEnd(el, one);", to: "", test: "at its end" },
  { name: "what grows does not move the list", in: "lib-message-list", file: "message-list.js", from: "if (one.end && !marks(box)) toEnd(el, one);", to: ";", test: "at its end" },
  { name: "a person who went up is taken back", in: "lib-message-list", file: "message-list.js", from: "if (up) { if (far > 1) one.end = false; }", to: "if (up) {}", test: "at its end" },
  { name: "no key for new messages", in: "lib-message-list", file: "message-list.js", from: "hideIt(named(el, 'more'), false);", to: "", test: "at its end" },
  { name: "mine does not go to the end", in: "lib-message-list", file: "message-list.js", from: "news.some(message => message.hasAttribute('data-mine')) || ", to: "", test: "at its end" },
  { name: "each word of a growing message is told", in: "lib-message-list", file: "message-list.js", from: "if (!mine && is !== 'grows') told.push", to: "if (!mine) told.push", test: "screen reader hears each" },
  { name: "a whole message is not told", in: "lib-message-list", file: "message-list.js", from: "} else if (was === 'grows' && is !== 'grows' && !mine) told.push(wordsOf(message));", to: "}", test: "screen reader hears each" },
  { name: "an older message is told", in: "lib-message-list", file: "message-list.js", from: "i > after && !history;", to: "!history;", test: "screen reader hears each" },
  { name: "a fault is not told", in: "lib-message-list", file: "message-list.js", from: "if (is === 'failed' && (", to: "if (is === 'no' && (", test: "screen reader hears each" },
  { name: "a message that waits says it went out", in: "lib-message-list", file: "message-list.js", from: "hideIt(named(message, 'sent'), is !== '');", to: "hideIt(named(message, 'sent'), is === 'failed');", test: "each state" },
  { name: "a growing message is not busy", in: "lib-message-list", file: "message-list.js", from: "set(message, 'aria-busy', 'true'); else", to: "message; else", test: "each state" },
  { name: "the focus is lost with send again", in: "lib-message-list", file: "message-list.js", from: "  message.focus();\n", to: "", test: "by key" },
  { name: "a broken promise stays on its way", in: "lib-message-list", file: "message-list.js", from: "v => end(v !== false)", to: "v => end(true)", test: "by key" },
  { name: "the words are drawn as HTML", in: "lib-message-list", file: "message-list.js", from: "said.textContent = said.textContent", to: "said.innerHTML = said.textContent", test: "words are words" },
  { name: "Shift and Enter send", in: "lib-message-field", file: "message-field.js", from: "if (e.shiftKey || e.altKey", to: "if (e.altKey", test: "composing person" },
  { name: "a composing person sends", in: "lib-message-field", file: "message-field.js", from: " || e.isComposing || e.keyCode === 229", to: "", test: "composing person" },
  { name: "spaces are sent", in: "lib-message-field", file: "message-field.js", from: "text = field.value.trim();", to: "text = field.value;", test: "composing person" },
  { name: "the field keeps its words", in: "lib-message-field", file: "message-field.js", from: "field.value = '';", to: "", test: "composing person" },
  { name: "it does not grow", in: "lib-message-field", file: "message-field.js", from: "input(e) { const el = partOf(e, PART); if (el && e.target.matches(FIELD)) grow(e.target); },", to: "input() {},", test: "grows with" },
  { name: "it stays large after a send", in: "lib-message-field", file: "message-field.js", from: "field.value = '';\n      grow(field);", to: "field.value = '';", test: "grows with" },
  { name: "the words go when the app says no", in: "lib-message-field", file: "message-field.js", from: "if (!send(el, { text }) || isControlled(el)) return;", to: "send(el, { text });", test: "words stay" },
  { name: "a button that is off sends", in: "lib-message-field", file: "message-field.js", from: "|| button && isOff(button)", to: "", test: "words stay" },
  // the repairs after the blind review
  { name: "a history is read out", in: "lib-message-list", file: "message-list.js", from: "const history = after < 0 && now.length > 1;", to: "const history = false;", test: "a history that comes" },
  { name: "a message is known by its node alone", in: "lib-message-list", file: "message-list.js", from: "?? seen.get(idOf(message));", to: ";", test: "a history that comes" },
  { name: "a box drawn anew begins at its end", in: "lib-message-list", file: "message-list.js", from: "else { box.scrollTop = old.at; one.at = box.scrollTop; }", to: "", test: "a history that comes" },
  { name: "older messages move what is read", in: "lib-message-list", file: "message-list.js", from: "  hold(el, one);\n", to: "", test: "at 0 px" },
  { name: "the last words take the place of all before", in: "lib-message-list", file: "message-list.js", from: "wait.push(...words);", to: "wait.splice(0, wait.length, ...words);", test: "one after the other" },
  { name: "the focus is lost with the key", in: "lib-message-list", file: "message-list.js", from: "one.box.focus({ preventScroll: true });", to: ";", test: "nothing new is left" },
  { name: "the key stays with nothing new", in: "lib-message-list", file: "message-list.js", from: "|| !now.some(", to: "&& !now.some(", test: "nothing new is left" },
  { name: "a message drawn again loses the focus", in: "lib-message-list", file: "message-list.js", from: "redrawn(el, message, el.id, root, true, drawn) ||", to: "", test: "draws the message again" },
  { name: "an old try ends a new one", in: "lib-message-list", file: "message-list.js", from: "tries.get(message) !== turn || ", to: "", test: "ends late" },
  { name: "a selection is run away from", in: "lib-message-list", file: "message-list.js", from: "return !!s && !s.isCollapsed", to: "return false && !s.isCollapsed", test: "small way up" },
  { name: "Arabic words run from the left", in: "lib-message-list", file: "message-list.js", from: "give(text, 'dir', 'auto');", to: ";", test: "Arabic words" },
  { name: "a long name makes the list wider", in: "lib-message-list", file: "message-list.css", from: "min-width: 0; overflow-wrap: anywhere; }\n/*", to: "}\n/*", test: "long name" },
  { name: "the value the app wrote does not set the height", in: "lib-message-field", file: "message-field.js", from: "    grow(field);\n  },", to: "  },", test: "with data-controlled" },
  { name: "signs of no width are sent", in: "lib-message-field", file: "message-field.js", from: "/^[\\s\\p{Cf}]*$/u.test(text)", to: "!text", test: "no width" },
];

// with no import.meta and no await out here: the tests take this table through require(), and there is none of the two
if (process.argv[1]?.endsWith('faults-ar33.mjs')) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = join(dirname(process.argv[1]), '../../../ui');
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `ar33.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  Promise.all(Array.from({ length: 3 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); })).then(() => {
    console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
    process.exitCode = missed.length ? 1 : 0;
  });
}
