#!/usr/bin/env node
// Planted faults of progress and waiting (AR-18.8): each must turn a test of ui/tests/lib-waiting.spec.ts red.
//   node docs/plans/ar-18/faults-8.mjs [<number> ...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: words of the test that can see it. */
export const FAULTS = [
  { name: 'nobody hears it', file: 'said.js', from: "give(said, 'role', 'status');", to: '', test: 'progress: the start and the end' },
  { name: 'the line of the start stays at the end', file: 'said.js', from: 'if (state !== is) hideIt(named(el, name), true);', to: ';', test: 'progress: the start and the end' },
  { name: 'the end is not said', file: 'said.js', from: "const LINE = { work: 'start', done: 'done',", to: "const LINE = { work: 'start', done: 'none',", test: 'progress: the start and the end' },
  { name: 'each step is a new start', file: 'said.js', from: 'if (w.told || line() && !line().hidden) return', to: "if (line()) line().textContent = `${named(el, 'value')?.textContent}`; if (w.told || line() && !line().hidden) return", test: 'progress: the start and the end' },
  { name: 'data-is is not looked at', file: 'core.js', from: "'data-is', ", to: '', test: 'progress: the start and the end' },
  { name: 'the count is not the value of the bar', file: 'progress.js', from: "set(bar, 'aria-valuetext', value);", to: '', test: 'progress: the start and the end' },
  { name: 'the bar has no name', file: 'progress.js', from: "give(label, 'for', idOf(bar, root));", to: ';', test: 'progress: the start and the end' },
  { name: 'done is no full bar', file: 'progress.js', from: 'bar.value = bar.max;', to: ';', test: 'progress with no known end' },
  { name: 'a bar that begins again is filled again', file: 'progress.js', from: 'full.add(el);', to: '', test: 'progress with no known end' },
  { name: 'old words stay the value', file: 'progress.js', from: "else if (told.delete(bar)) bar.removeAttribute('aria-valuetext');", to: '', test: 'progress with no known end' },
  { name: 'words come with their region', file: 'said.js', from: 'w.born + NEW - performance.now()', to: '0', test: 'a part that comes with its work' },
  { name: 'a short wait blinks', file: 'waiting.js', from: 'LATE = 1000', to: 'LATE = 0', test: 'waiting: a short one' },
  { name: 'a word of the app begins the second anew', file: 'said.js', from: 'else if (!w.timer) w.timer =', to: 'else clearTimeout(w.timer), w.timer =', test: 'waiting: after a second' },
  { name: 'the words come after the end', file: 'said.js', from: 'clearTimeout(w.timer);', to: '', test: 'a wait that is over before' },
  { name: 'the end waits a second too', file: 'said.js', from: "is === 'work' ? after : 0", to: 'after', test: 'waiting: after a second' },
  { name: 'the sign never comes', file: 'waiting.js', from: "on => hideIt(named(el, 'sign'), !on)", to: '() => {}', test: 'waiting: after a second' },
  { name: 'the sign stays after a bad end', file: 'waiting.js', from: "on => hideIt(named(el, 'sign'), !on)", to: "on => { if (on) hideIt(named(el, 'sign'), false); }", test: 'a bad end is heard and seen' },
  { name: 'the end is seen', file: 'waiting.css', from: 'clip-path: inset(50%);', to: '', test: 'waiting: after a second' },
  { name: 'what loads is not busy', file: 'waiting.js', from: "set(now, 'aria-busy', true);", to: '', test: 'waiting: after a second' },
  { name: 'what loaded stays busy', file: 'waiting.js', from: "was.removeAttribute('aria-busy');", to: '', test: 'what was busy is let go' },
  { name: 'a part that is taken out leaves its region busy', file: 'core.js', from: 'PARTS.get(el.dataset.part)?.gone?.(el);', to: ';', test: 'a part that a framework takes out' },
  { name: 'the first of two waits frees the region', file: 'waiting.js', from: 'if (!parts.size) was', to: 'was', test: 'a part that a framework takes out' },
  { name: 'a second run with no known end is full', file: 'progress.js', from: "bar.removeAttribute('value');", to: ';', test: 'a second run has no known end' },
  { name: 'the words of the app for the value are taken away', file: 'progress.js', from: 'else if (told.delete(bar)) bar', to: 'else bar', test: 'a second run has no known end' },
  { name: 'the library writes after the app took over', file: 'said.js', from: ' && !isControlled(el)) show();', to: ') show();', test: 'data-controlled: the app draws it' },
  { name: 'words from the start are taken away and come back', file: 'said.js', from: '|| line() && !line().hidden) return', to: ") return", test: 'words that are in the page' },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const some = process.argv.slice(2).map(Number), left = FAULTS.map((f, i) => ({ ...f, n: i + 1 })).filter(f => !some.length || some.includes(f.n)), missed = [], UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
  const one = f => new Promise(done => {
    const out = mkdtempSync(join(tmpdir(), 'fault-')), words = f.test.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const p = spawn('npx', ['playwright', 'test', 'lib-waiting', '--project', 'chromium', '--workers', '1', '--timeout', '15000', '--max-failures', '1', '--output', out, '-g', words], { cwd: UI, env: { ...process.env, FAULT: `8.${f.n}` } });
    let said = ''; p.stdout.on('data', d => { said += d; });
    p.on('close', code => { rmSync(out, { recursive: true, force: true }); const ok = code === 1 && /\d+ failed/.test(said) && !/finds nothing to change|browserType.launch/.test(said); /* no browser is no fault found */ console.log(`${ok ? 'found ' : 'MISSED'} ${f.n} ${f.name}`); if (!ok) missed.push(f.n); done(); });
  });
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f = left.shift(); f; f = left.shift()) await one(f); }));
  console.log(missed.length ? `not found: ${missed.join(', ')}` : 'each fault is found');
  process.exitCode = missed.length ? 1 : 0;
}
