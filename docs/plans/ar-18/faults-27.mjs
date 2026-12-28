#!/usr/bin/env node
// Planted faults in the person, and in the words that are cut: each must make a test of ui/tests/lib-person.spec.ts or lib-cut-words.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-27.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PERSON = 'lib-person', CUT = 'lib-cut-words';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: 'the letters are not made', in: PERSON, file: 'person.js', from: 'letters.textContent = text;', to: '0;', test: 'with no picture there' },
  { name: 'one letter alone', in: PERSON, file: 'person.js', from: '[words[0], words.at(-1)]', to: '[words[0]]', test: 'with no picture there' },
  { name: 'the second word and not the last one', in: PERSON, file: 'person.js', from: 'words.at(-1)]', to: 'words[1]]', test: 'the letters: the first' },
  { name: 'a dash is a word', in: PERSON, file: 'person.js', from: 'word.replace(/^[^\\p{L}\\p{N}]+/u, \'\')', to: 'word', test: 'the letters: the first' },
  { name: 'the accent is lost', in: PERSON, file: 'person.js', from: 'if (!Intl.Segmenter) return [...word][0];', to: 'return [...word][0];', test: 'the letters: the first' },
  { name: 'small letters', in: PERSON, file: 'person.js', from: 'first(up(first(word)))', to: 'first(word)', test: 'the letters: the first' },
  { name: 'the letters of the app count for nothing', in: PERSON, file: 'person.js', from: 'own ?? ', to: '', test: 'the letters: the first' },
  { name: 'with no name the letters of the one before stay', in: PERSON, file: 'person.js', from: 'if ((name || own) && letters', to: 'if (text && letters', test: 'the letters: the first' },
  { name: 'the large letters of another language', in: PERSON, file: 'person.js', from: 'text.toLocaleUpperCase(lang)', to: 'text.toUpperCase()', test: 'large in the way' },
  { name: 'a language that nobody knows breaks it', in: PERSON, file: 'person.js', from: 'catch { return text.toUpperCase(); }', to: 'finally {}', test: 'large in the way' },
  { name: 'a picture that came is not heard', in: PERSON, file: 'person.js', from: 'load: came, ', to: '', test: 'until the picture' },
  { name: 'a picture that did not come is not heard', in: PERSON, file: 'person.js', from: ', error: came', to: '', test: 'with no picture there' },
  { name: 'load is not heard on the way down', in: PERSON, file: 'core.js', from: '\'load\', ', to: '', test: 'until the picture' },
  { name: 'a broken picture counts', in: PERSON, file: 'person.js', from: 'picture.naturalWidth > 0', to: 'true', test: 'with no picture there' },
  { name: 'the letters show through', in: PERSON, file: 'person.css', from: '[data-part="person"][data-is="picture"] [data-el="letters"], ', to: '', test: 'with no picture there' },
  { name: 'where the app draws it, it writes', in: PERSON, file: 'person.js', from: '!isControlled(el)', to: 'true', test: 'nobody has no letters' },
  { name: 'one sees the name of a face alone', in: PERSON, file: 'person.css', from: 'width: 1px; height: 1px;', to: '', test: 'heard one time' },
  { name: 'a long name takes the room of the face', in: PERSON, file: 'person.css', from: 'place-items: center; flex: none;', to: 'place-items: center;', test: 'a long name' },
  { name: 'from right to left it is 3+', in: PERSON, file: 'person.css', from: 'direction: ltr; unicode-bidi: isolate;', to: '', test: 'a long name' },
  { name: 'an address that goes is not seen', in: PERSON, file: 'core.js', from: ', \'src\']', to: ']', test: 'with no picture there' },
  { name: 'a large letter that is two', in: PERSON, file: 'person.js', from: 'first(up(first(word)))', to: 'up(first(word))', test: 'the letters: the first' },
  { name: 'one takes the button of another', in: CUT, file: 'cut-words.js', from: '.find(one => one.closest(`[data-part="${PART}"]`) === el)', to: '[0]', test: 'one in another' },
  { name: 'the words of a person are those of the button', in: CUT, file: 'cut-words.js', from: 'named(button, \'more\')', to: 'named(el, \'more\')', test: 'one in another' },
  { name: 'open and cut in the middle it is not measured', in: CUT, file: 'cut-words.js', from: 'sizes.observe(own(el, \'words\'));', to: 'sizes.observe(words);', test: 'cut in the middle and' },
  { name: 'the end lies over the button', in: CUT, file: 'cut-words.css', from: 'max-width: 100%; overflow: hidden; text-overflow', to: 'text-overflow', test: 'cut in the middle and' },
  { name: 'a press does nothing', in: CUT, file: 'cut-words.js', from: 'el.toggleAttribute(OPEN, on);', to: '', test: 'a press shows' },
  { name: 'the words of the button stay', in: CUT, file: 'cut-words.js', from: 'hideIt(named(button, \'more\'), on);', to: '', test: 'a press shows' },
  { name: 'it does not say that it is open', in: CUT, file: 'cut-words.js', from: 'set(button, \'aria-expanded\', on);', to: 'set(button, \'aria-expanded\', false);', test: 'a press shows' },
  { name: 'the button is always there', in: CUT, file: 'cut-words.js', from: '!isCut(el) && root', to: 'false && root', test: 'with nothing cut' },
  { name: 'another width is not seen', in: CUT, file: 'cut-words.js', from: 'sizes.observe(own(el, \'words\'));', to: '', test: 'with nothing cut' },
  { name: 'a place that nobody sees counts as whole', in: CUT, file: 'cut-words.js', from: 'if (words.clientWidth) hideIt(button, !isCut(el) &&', to: 'hideIt(button, !(words.clientWidth && isCut(el)) &&', test: 'where the place comes' },
  { name: 'the button makes its own need', in: CUT, file: 'cut-words.css', from: '[data-measure] [data-el="all"] { position: absolute; }', to: '[data-measure] [data-el="all"] { }', test: 'one line: the button' },
  { name: 'the gap of a button that is not there', in: CUT, file: 'cut-words.css', from: 'column-gap: 0;', to: '', test: 'one line: the button' },
  { name: 'open, it is asked as it stands', in: CUT, file: 'cut-words.js', from: 'el.setAttribute(ASKS, \'\');', to: '', test: 'a button that is open' },
  { name: 'the end gives way', in: CUT, file: 'cut-words.css', from: 'flex: none; box-sizing: border-box; max-width: 100%;', to: 'min-width: 0;', test: 'cut in the middle' },
  { name: 'a link in what is cut is not shown', in: CUT, file: 'cut-words.js', from: 'words.addEventListener(\'scroll\', found);', to: '', test: 'a link in what' },
  { name: 'the button goes away under the focus', in: CUT, file: 'cut-words.js', from: ' && root.activeElement !== button', to: '', test: 'that has the focus' },
  { name: 'it stays for ever', in: CUT, file: 'cut-words.js', from: '=== \'all\') later([el]);', to: '=== \'all\') 0;', test: 'that has the focus' },
  { name: 'a no of the app counts for nothing', in: CUT, file: 'cut-words.js', from: 'if (!send(el, { open: on })) return false;', to: 'send(el, { open: on });', test: 'the app says no' },
  { name: 'the button is left over the window', in: CUT, file: 'cut-words.js', from: 'button.scrollIntoView({ block: \'nearest\' })', to: '0', test: 'cut again far' },
  { name: 'on paper it is cut', in: CUT, file: 'cut-words.css', from: '@media not print', to: '@media all', test: 'all the words are heard' },
  { name: 'on paper there is a button', in: CUT, file: 'cut-words.css', from: '@media print { [data', to: '@media tty { [data', test: 'all the words are heard' },
  { name: 'the number of lines counts for nothing', in: CUT, file: 'cut-words.css', from: '[data-lines="2"]) { --lines: 2; }', to: '[data-lines="2"]) { }', test: 'a press shows' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `27.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
