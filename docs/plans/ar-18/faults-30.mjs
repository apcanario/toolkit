#!/usr/bin/env node
// Planted faults in the error page, and in the used space: each must make a test of ui/tests/lib-error-page.spec.ts or lib-used-space.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-30.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const LOST = 'lib-error-page', SPACE = 'lib-used-space';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: 'the title cannot take the focus', in: LOST, file: 'error-page.js', from: 'if (named(el, \'title\')) give(named(el, \'title\'), \'tabindex\', -1);', to: '', test: 'the title is a heading' },
  { name: 'the words of a try in vain are not heard', in: LOST, file: 'error-page.js', from: 'give(named(el, \'said\'), \'role\', \'status\')', to: '0', test: 'the title is a heading' },
  { name: 'the button tries nothing', in: LOST, file: 'error-page.js', from: 'act(el, el, again,', to: '(() => {})(el, el, again,', test: 'a try in vain' },
  { name: 'a second try while it is busy', in: LOST, file: 'error-page.js', from: ' && again.getAttribute(\'aria-busy\') !== \'true\'', to: '', test: 'a try in vain' },
  { name: 'a button that is off tries', in: LOST, file: 'error-page.js', from: '!isOff(again) && ', to: '', test: 'the app says no' },
  { name: 'a held key tries again and again', in: LOST, file: 'error-page.js', from: 'if (e.repeat && e.key', to: 'if (false && e.key', test: 'held is one try' },
  { name: 'the next press does not count', in: LOST, file: 'error-page.js', from: 'if (e.repeat && e.key', to: 'if (e.key', test: 'held is one try' },
  { name: 'a good end is a bad one', in: LOST, file: 'message.js', from: 'if (good) away(el, message); else stillNot(message);', to: 'stillNot(message);', test: 'a good end' },
  { name: 'another fault has the words of the one before', in: LOST, file: 'error-page.js', from: '    tidy(el, root);\n', to: '', test: 'the same element' },
  { name: 'the busy sign stays', in: LOST, file: 'message.js', from: '    button.removeAttribute(\'aria-busy\');\n', to: '', test: 'a try in vain' },
  { name: 'a fault of the app is a good end', in: LOST, file: 'message.js', from: '() => end(false)', to: '() => end(true)', test: 'a try in vain' },
  { name: 'the second bad end is not heard', in: LOST, file: 'message.js', from: 'again.style.visibility = \'hidden\';', to: '', test: 'a try in vain' },
  { name: 'busy with the fault of before', in: LOST, file: 'message.js', from: 'over || now.said !== wordsOf(message)', to: 'over', test: 'another fault comes' },
  { name: 'a late answer counts', in: LOST, file: 'message.js', from: 'if (tries.get(message) !== now) return;', to: '', test: 'comes late' },
  { name: 'the focus jumps to the foot of the page', in: LOST, file: 'message.js', from: 'if (message === el) return false;', to: '', test: 'the real page there' },
  { name: 'a no of the app counts for nothing', in: LOST, file: 'message.js', from: 'if (!ask(el, message, detail) || !detail.until) return;', to: 'ask(el, message, detail);', test: 'the app says no' },
  { name: 'one letter of the number is marked', in: LOST, file: 'error-page.css', from: 'user-select: all; -webkit-user-select: all;', to: '', test: 'one press marks' },
  { name: 'a long word goes out', in: LOST, file: 'error-page.css', from: ' overflow-wrap: anywhere;', to: '', test: 'no word goes out' },
  { name: 'the ways do not break', in: LOST, file: 'error-page.css', from: 'flex-wrap: wrap;', to: '', test: 'no word goes out' },
  { name: 'nearly full is not told', in: SPACE, file: 'used-space.js', from: 'value >= at(\'high\')', to: 'false', test: 'the numbers say' },
  { name: 'nearly full begins after high', in: SPACE, file: 'used-space.js', from: 'value >= at(\'high\')', to: 'value > at(\'high\')', test: 'the numbers say' },
  { name: 'a number alone is not seen', in: SPACE, file: 'used-space.js', from: '    watch(bar);', to: '', test: 'the number alone' },
  { name: 'full is only nearly full', in: SPACE, file: 'used-space.js', from: 'value === most ? \'full\' : ', to: '', test: 'the numbers say' },
  { name: 'over the limit is full', in: SPACE, file: 'used-space.js', from: 'value > most ? \'over\' : value === most', to: 'value >= most', test: 'the numbers say' },
  { name: 'it reads what the browser cut', in: SPACE, file: 'used-space.js', from: 'at = name => parseFloat(bar.getAttribute(name))', to: 'at = name => bar[name]', test: 'the numbers say' },
  { name: 'not counted is empty', in: SPACE, file: 'used-space.js', from: 'if (!has(\'value\')) return \'none\';', to: 'if (!has(\'value\')) return \'good\';', test: 'nobody counted' },
  { name: 'an empty number counts', in: SPACE, file: 'used-space.js', from: ' && Number.isFinite(parseFloat(bar.getAttribute(name)))', to: '', test: 'nobody counted' },
  { name: 'with no max the end is 100', in: SPACE, file: 'used-space.js', from: 'has(\'max\') ? at(\'max\') : 1', to: 'has(\'max\') ? at(\'max\') : 100', test: 'with no high' },
  { name: 'all lines show', in: SPACE, file: 'used-space.js', from: 'hideIt(named(el, name), name !== is)', to: 'hideIt(named(el, name), false)', test: 'the numbers say' },
  { name: 'nobody hears the line', in: SPACE, file: 'used-space.js', from: 'give(said, \'role\', \'status\');', to: ';', test: 'heard when it comes' },
  { name: 'in a table each one speaks', in: SPACE, file: 'used-space.js', from: 'if (said && !small)', to: 'if (said)', test: 'small: one line' },
  { name: '80 percent and no words', in: SPACE, file: 'used-space.js', from: 'set(bar, \'aria-valuetext\', text)', to: '0', test: 'goes to the bar' },
  { name: 'old words stay', in: SPACE, file: 'used-space.js', from: 'else bar.removeAttribute(\'aria-valuetext\')', to: 'else 0', test: 'goes to the bar' },
  { name: 'the label is of no bar', in: SPACE, file: 'used-space.js', from: 'give(label, \'for\', idOf(bar, root))', to: '0', test: 'goes to the bar' },
  { name: 'a name that is no label is lost', in: SPACE, file: 'used-space.js', from: 'give(bar, \'aria-labelledby\', idOf(label, root))', to: '0', test: 'goes to the bar' },
  { name: 'the name of the app is lost', in: SPACE, file: 'used-space.js', from: ' && !bar.ariaLabel', to: '', test: 'goes to the bar' },
  { name: 'small, the state is not heard', in: SPACE, file: 'used-space.js', from: 'small ? words(named(el, is)) : \'\'', to: '\'\'', test: 'small: one line' },
  { name: 'the line is heard twice', in: SPACE, file: 'used-space.js', from: 'small ? words(named(el, is)) : \'\'', to: 'words(named(el, is))', test: 'goes to the bar' },
  { name: 'small, one sees the name', in: SPACE, file: 'used-space.css', from: 'width: 1px; height: 1px; margin: -1px;', to: '', test: 'small: one line' },
  { name: 'small, one sees the line', in: SPACE, file: 'used-space.css', from: '[data-small] > [data-el="said"] { display: none; }', to: '[data-small] > [data-el="said"] { }', test: 'small: one line' },
  { name: 'small, the bar stands under the number', in: SPACE, file: 'used-space.css', from: '[data-el="bar"]) { grid-area: 1 / 2; }', to: '[data-el="bar"]) { }', test: 'small: one line' },
  { name: 'the bar is short', in: SPACE, file: 'used-space.css', from: 'display: block; width: 100%;', to: '', test: 'as wide as its place' },
  { name: 'a long name goes out', in: SPACE, file: 'used-space.css', from: '[data-el="label"]) { overflow-wrap: anywhere; }', to: '[data-el="label"]) { }', test: 'as wide as its place' },
  { name: 'the number turns round', in: SPACE, file: 'used-space.css', from: 'unicode-bidi: plaintext;', to: '', test: 'as wide as its place' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `30.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
