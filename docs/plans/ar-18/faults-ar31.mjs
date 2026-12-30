#!/usr/bin/env node
// Planted faults in the component of AR-31 (code-block): each must make a test of ui/tests/lib-code-block.spec.ts red. The faults of a look stand in ui/each/code-block.json.
//   node docs/plans/ar-18/faults-ar31.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "a word is put into an element", in: "lib-code-block", file: "code-block.js", from: "    highlight.add(range);", to: "    highlight.add(range); if (first === last) { const e = document.createElement('b'); range.surroundContents(e); }", test: "marked by kind" },
  { name: "no word is marked", in: "lib-code-block", file: "code-block.js", from: "    highlight.add(range);", to: "", test: "marked by kind" },
  { name: "the marks of before stay", in: "lib-code-block", file: "code-block.js", from: "  clear(el);\n  const code", to: "  const code", test: "marked anew" },
  { name: "a block that goes keeps its marks", in: "lib-code-block", file: "code-block.js", from: "{ clear(el); away.add(el); }", to: "{ away.add(el); }", test: "marked anew" },
  { name: "a block that comes back stays plain", in: "lib-code-block", file: "code-block.js", from: "else if (el.isConnected && away.has(el)) paint(el);", to: "", test: "goes and comes back" },
  { name: "only the first piece of the text is read", in: "lib-code-block", file: "code-block.js", from: "text += node.data;", to: "text ||= node.data;", test: "two pieces" },
  { name: "a line break at the end has a number", in: "lib-code-block", file: "code-block.js", from: "text.replace(/\\n$/, '')", to: "text", test: "has its number" },
  { name: "another language is read as JavaScript", in: "lib-code-block", file: "code-words.js", from: "return Object.hasOwn(READERS, of) && text.length <= MOST ? read(READERS[of], text) : [];", to: "return read(READERS[of] ?? READERS.js, text);", test: "another language stays plain" },
  { name: "the code wraps", in: "lib-code-block", file: "code-block.css", from: "flex: 1 0 auto; white-space: pre;", to: "flex: 1 1 0; white-space: pre-wrap; overflow-wrap: anywhere;", test: "scrolls in the box" },
  { name: "the box does not scroll", in: "lib-code-block", file: "code-block.css", from: "overflow: auto;", to: "overflow: hidden;", test: "a swipe" },
  { name: "the figure keeps its margin", in: "lib-code-block", file: "code-block.css", from: "max-width: 100%; margin: 0; }", to: "max-width: 100%; }", test: "a swipe" },
  { name: "the numbers go away with the code", in: "lib-code-block", file: "code-block.css", from: "position: sticky; left: 0;", to: "position: static;", test: "numbers stay" },
  { name: "the code runs from the right", in: "lib-code-block", file: "code-block.css", from: "direction: ltr; text-align: left;", to: "", test: "right to left" },
  { name: "numbers where none are asked for", in: "lib-code-block", file: "code-block.css", from: ":not([data-numbers])", to: ":not([data-numbers]):not(*)", test: "no data-numbers" },
  { name: "forced colours keep the colours of the words", in: "lib-code-block", file: "draw/code-block.css", from: "background: Canvas; color: CanvasText; border-color: CanvasText;", to: "forced-color-adjust: none;", test: "forced colours" }
];

// with no import.meta and no await out here: the tests take this table through require(), and there is none of the two
if (process.argv[1]?.endsWith('faults-ar31.mjs')) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = join(dirname(process.argv[1]), '../../../ui');
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `ar31.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  Promise.all(Array.from({ length: 3 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); })).then(() => {
    console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
    process.exitCode = missed.length ? 1 : 0;
  });
}
