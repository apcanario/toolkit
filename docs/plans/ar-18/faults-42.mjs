#!/usr/bin/env node
// Planted faults in a QR code: each must make a test of ui/tests/lib-qr-code.spec.ts red. The faults of a look stand in ui/tests/front-check.spec.ts.
//   node docs/plans/ar-18/faults-42.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CODE = 'lib-qr-code';
/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it, `in`: its file. */
export const FAULTS = [
  { name: "the address is not the one of the link", in: CODE, file: "qr-code.js", from: "el.dataset.text ?? link?.href ?? ''", to: "el.dataset.text ?? link?.textContent ?? ''", test: "it says the address" },
  { name: "another address, the same code", in: CODE, file: "qr-code.js", from: "  watch(el);\n", to: "", test: "it says the address" },
  { name: "the watch sees all but the address", in: CODE, file: "qr-code.js", from: "['href', 'data-level']", to: "['data-level']", test: "it says the address" },
  { name: "one free square round it", in: CODE, file: "qr-code.js", from: "QUIET = 4", to: "QUIET = 1", test: "whole number" },
  { name: "the old code comes again", in: CODE, file: "qr-code.js", from: "was?.key === key", to: "was", test: "a text that is no" },
  { name: "letters and not bytes", in: CODE, file: "qr-code.js", from: "bytes = new TextEncoder().encode(text)", to: "bytes = [...text].map(c => c.charCodeAt(0) & 255)", test: "a text that is no" },
  { name: "the link goes before the text", in: CODE, file: "qr-code.js", from: "el.dataset.text ?? link?.href ?? ''", to: "link?.href ?? el.dataset.text ?? ''", test: "a text that is no" },
  { name: "the count is not told", in: CODE, file: "qr-code.js", from: "el.style.setProperty('--qr-count', path.count)", to: "0", test: "whole number" },
  { name: "an old code stays in the page", in: CODE, file: "qr-code.js", from: "else dots.removeAttribute('d');", to: "", test: "too old" },
  { name: "no button when it is old", in: CODE, file: "qr-code.js", from: "hide(again, is !== 'old')", to: "hide(again, true)", test: "too old" },
  { name: "the link of an old code stays", in: CODE, file: "qr-code.js", from: "hide(link, shut)", to: "hide(link, false)", test: "too old" },
  { name: "the focus is lost", in: CODE, file: "qr-code.js", from: "if (to !== at) to.focus();", to: "", test: "too old" },
  { name: "the part cannot take the focus", in: CODE, file: "qr-code.js", from: "if (to === el) set(el, 'tabindex', -1);", to: "", test: "too old" },
  { name: "the focus stays on the part", in: CODE, file: "qr-code.js", from: "at === el || ", to: "", test: "too old" },
  { name: "the press does nothing", in: CODE, file: "qr-code.js", from: "set(now, 'data-is', 'waits');", to: "", test: "too old" },
  { name: "the app cannot say no", in: CODE, file: "qr-code.js", from: "go = send(el, { again: true })", to: "go = (send(el, { again: true }), true)", test: "too old" },
  { name: "read with no words", in: CODE, file: "qr-code.js", from: "LINES = ['waits', 'old', 'read', 'long']", to: "LINES = ['waits', 'old', 'long']", test: "read, waiting" },
  { name: "too long says nothing", in: CODE, file: "qr-code.js", from: "(path ? '' : 'long')", to: "''", test: "read, waiting" },
  { name: "too long hides the link", in: CODE, file: "qr-code.js", from: "shut = ['waits', 'old', 'read']", to: "shut = ['waits', 'old', 'read', 'long']", test: "read, waiting" },
  { name: "the level of the app is not heard", in: CODE, file: "qr-code.js", from: "codeOf(text, el.dataset.level)", to: "codeOf(text)", test: "read, waiting" },
  { name: "an empty text is a code", in: CODE, file: "qr-code.js", from: "text ? '' : 'waits'", to: "''", test: "read, waiting" },
  { name: "the app does it, and the library too", in: CODE, file: "qr-code.js", from: "go = send(el, { again: true })", to: "go = send(el, { again: true }) || isControlled(el)", test: "data-controlled" },
  { name: "half pixels", in: CODE, file: "qr-code.css", from: "max(round(down, var(--wide), var(--count) * 1px), var(--count) * 3px)", to: "max(var(--wide), var(--count) * 3px)", test: "whole number" },
  { name: "finer than 3 px", in: CODE, file: "qr-code.css", from: "var(--count) * 3px);", to: "var(--count) * 1px);", test: "whole number" },
  { name: "the app cannot say how wide", in: CODE, file: "qr-code.css", from: "var(--qr-size, calc(240px - 60px * var(--a-dense, 0)))", to: "240px", test: "whole number" },
  { name: "it is not in the middle", in: CODE, file: "qr-code.css", from: "margin: max(0px, round(down, (100% - var(--code)) / 2, 1px));", to: "", test: "whole number" },
  { name: "the middle is half a pixel", in: CODE, file: "qr-code.css", from: "max(0px, round(down, (100% - var(--code)) / 2, 1px))", to: "calc((100% - var(--code)) / 2)", test: "whole number" },
  { name: "wider than its place", in: CODE, file: "qr-code.css", from: "max-width: calc(100% - 2px); ", to: "", test: "narrow place" },
  { name: "the words never go under it", in: CODE, file: "qr-code.css", from: "flex-wrap: wrap;", to: "", test: "narrow place" },
  { name: "what is hidden shows", in: CODE, file: "qr-code.css", from: "[data-part=\"qr-code\"] [data-el][hidden] { display: none; }", to: "[data-part=\"qr-code\"] svg { display: block !important; }", test: "read, waiting" },
  { name: "a button on paper", in: CODE, file: "qr-code.css", from: "[data-el=\"again\"] { display: none; } }", to: "[data-el=\"again\"] { } }", test: "on paper" },
  { name: "it waits though the app has answered", in: CODE, file: "qr-code.js", from: "now?.dataset.is === 'old'", to: "now", test: "answers at once" },
  { name: "the focus is lost with an app that draws", in: CODE, file: "qr-code.js", from: "!redrawn(el, again, id, root, focused, stop) && go", to: "go", test: "draws the inside" },
  { name: "the level alone does nothing", in: CODE, file: "qr-code.js", from: "['href', 'data-level']", to: "['href']", test: "the level alone" },
  { name: "it can be pressed into the focus for ever", in: CODE, file: "qr-code.js", from: "e.target.removeAttribute('tabindex')", to: "0", test: "the level alone" },
  { name: "the edge counts", in: CODE, file: "qr-code.css", from: "{ box-sizing: content-box; }", to: "{ }", test: "whole number" },
  { name: "a part with no id that is drawn again breaks", in: CODE, file: "qr-code.js", from: "id ? root.getElementById(id) : null", to: "id && root.getElementById(id)", test: "the whole component" },
  { name: "another window takes the focus", in: CODE, file: "qr-code.js", from: "root.activeElement !== e.target &&", to: "", test: "another window" },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-'));
    const p = spawn('npx', ['playwright', 'test', f.in, '--project', 'chromium', '--workers', '1', '--timeout', '9000', '--max-failures', '1', '--output', out, '-g', f.test], { cwd: UI, env: { ...process.env, FAULT: `42.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
