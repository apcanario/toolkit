// The planted faults of the dial and the meter: each one is a small mistake in a file, and a test of ui/tests/lib-dial.spec.ts must be red with it.
//   node docs/plans/i5/faults.mjs        runs the tests one time for each fault, four at a time, and prints which test found it. A run ends at its first red test
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const JS = 'lib/instruments/dial.js', CSS = 'lib/instruments/dial.css', METER = 'lib/instruments/meter.js', PAGE = 'page', LOOKS = 'all looks';
export const FAULTS = [
  { name: 'up is less', file: JS, from: '(f.last - e.clientY)', to: '(e.clientY - f.last)' },
  { name: 'all of it is 200 px', file: JS, from: 'const WAY = 220', to: 'const WAY = 200' },
  { name: 'a touch alone moves the value', file: JS, from: "if (Math.hypot(e.clientX - f.x, e.clientY - f.y) <= slop) return;", to: '' },
  { name: 'the value jumps when the drag gets fine', file: JS, from: "f.raw += (f.last - e.clientY) / f.way * (fine ? FINE : 1);", to: "f.raw = placeOf(input) * 0 + 0.4 + (f.y - e.clientY) / f.way * (fine ? FINE : 1);" },
  { name: 'far to the side is not fine', file: JS, from: ' || Math.abs(e.clientX - f.x) > ASIDE', to: '' },
  { name: 'the event leaves in a later task', file: JS, from: "if (change(part, value, 'hand', fine)) f.told = true;", to: "setTimeout(() => { if (change(part, value, 'hand', fine)) f.told = true; });" },
  { name: 'two taps give the lowest value', file: JS, from: "once(part, homeOf(inputOf(part)), 'home')", to: "once(part, ends(inputOf(part))[0], 'home')" },
  { name: 'two slow taps are a double tap', file: JS, from: 'now.at - last.at < TWICE && ', to: '' },
  { name: 'a finger that is up still turns', file: JS, from: '  fingers.delete(e.pointerId);\n', to: '' },
  { name: 'a second finger takes the dial over', file: JS, from: "if (others.length && !part.hasAttribute('data-last')) return;", to: '' },
  { name: 'a finger on another dial is not heard', file: JS, from: '.filter(([, f]) => f.part === part)', to: '' },
  { name: 'the thumb runs away from the finger', file: JS, from: '.clientHeight - track.offsetHeight', to: '.clientHeight - 3 * track.offsetHeight' },
  { name: 'a typed number goes over the limit', file: JS, from: 'const [min, max] = ends(input), v = Math.min(max, Math.max(min, value));', to: 'const [min, max] = ends(input), v = value; if (input.type === "number") return v;' },
  { name: 'Escape keeps what is typed', file: JS, from: "if (number && e.key === 'Escape')", to: "if (number && e.key === 'Escapes')" },
  { name: 'no number is taken for zero', file: JS, from: "if (text !== '' && +text !== was)", to: 'if (+text !== was)' },
  { name: 'a drag on the number opens the keyboard', file: JS, from: 'if (f.moved || !whole ||', to: 'if (!whole ||' },
  { name: 'the wheel turns a dial that nobody touched', file: JS, from: 'root.activeElement !== input || ', to: '' },
  { name: 'Delete does nothing', file: JS, from: 'Delete: 0, Backspace: 0', to: '' },
  { name: 'the words do not reach the range', file: JS, from: "if (words) set(input, 'aria-valuetext', words);", to: '' },
  { name: 'the unit is not in the name', file: JS, from: "[label, named(part, 'unit')]", to: '[label]' },
  { name: 'the app cannot refuse', file: JS, from: 'if (!send(part, { value: to, at: placeOf(input, to), by, fine, item: input })) return false;', to: 'send(part, { value: to, at: placeOf(input, to), by, fine, item: input });' },
  { name: 'the end of a drag is not said', file: JS, from: 'if (f.told) done(part);', to: '' },
  { name: 'a tap leaves the mark of the focus', file: JS, from: '      tapped = true;\n', to: '' },
  { name: 'a drag scrolls the page', file: CSS, from: ' touch-action: none;', to: '' },
  { name: 'a finger covers the value and nobody says it', file: JS, from: "if (!over) return;", to: 'return;' },
  { name: 'the words go when the finger is past the value', file: JS, from: "if (part.hasAttribute('data-said')) return;", to: "part.removeAttribute('data-said');" },
  { name: 'the peak is not held', file: METER, from: 'else if (now - m.held > HOLD)', to: 'else' },
  { name: 'the frames go on at rest', file: METER, from: 'if (!value && !m.high.value && !m.peak && !m.told) seen.delete(part);', to: '' },
  { name: 'a high number between two frames is lost', file: METER, from: 'm.high = louder(m.high, m.last);', to: 'm.high = m.last;' },
  { name: 'a screen reader is told of each change', file: METER, from: 'if (now - m.said > SAID) say(part, m, now);', to: 'say(part, m, now);' },
  { name: 'less motion changes nothing in the meter', file: METER, from: 'const calm = still(part)', to: 'const calm = false' },
  { name: 'the level of a meter has a height', file: PAGE, in: LOOKS, from: 'clip-path: inset(calc(100% - var(--level, 0) * 100%) 0 0 0);', to: 'top: auto; height: calc(var(--level, 0) * 100%);' },
  { name: 'one look has a smaller dial', file: PAGE, in: LOOKS, from: '.v-tail {', to: '[data-part="dial"][data-part]:not([data-form])>[data-el="surface"]{--size:90px!important}.v-tail {' },
  { name: 'a dial grows under the finger', file: PAGE, in: LOOKS, from: '.v-tail {', to: '[data-down] .v-radar.v-radar{inset:-3px;width:102px}.v-tail {' },
  { name: 'a look has no mark of the focus', file: PAGE, in: LOOKS, from: '.v-tail {', to: '[data-focus]>.v-dial.v-dial{outline:none!important}.v-tail {' },
  { name: 'the show is loud', file: PAGE, in: LOOKS, from: '.v-tail {', to: '[data-down]>.v-dial{background:red;box-shadow:0 0 0 20px red}.v-tail {' },
  { name: 'data-plain has a dead way', file: JS, from: 'isPlain(part) ? 0 : SLOP', to: 'SLOP' },
  { name: 'data-plain has a fine drag', file: JS, from: '!isPlain(part) && (e.shiftKey', to: '(e.shiftKey' },
  { name: 'data-plain hears two taps', file: JS, from: 'if (isPlain(part)) return; // a tap', to: '// a tap' },
  { name: 'the way is not the surface', file: JS, from: "part.dataset.way === 'surface'", to: "part.dataset.way === 'none'" },
  { name: 'data-last: the second finger is not heard', file: JS, from: " && !part.hasAttribute('data-last')", to: '' },
  { name: 'data-last: the first finger goes on too', file: JS, from: 'for (const [id, f] of others) { fingers.delete(id);', to: 'for (const [, f] of others) {' },
  { name: 'after the way back nobody looks at the values', file: 'lib/core.js', from: "addEventListener('pageshow'", to: "addEventListener('pagehide'" },
  { name: 'a note has what sounds now, not the peak since the last one', file: METER, from: 'const { value, words } = m.top;', to: 'const { value, words } = m.now;' },
  { name: 'a note comes at once when it is silent', file: METER, from: 'if (now - m.said > SAID) say', to: 'if (now - m.said > SAID || !value) say' },
  { name: 'the last note is not the silence', file: METER, from: ' && !m.told)', to: ')' },
  { name: 'a meter that was taken out comes back with an old level', file: METER, from: 'm.top = m.last.value ? NONE : m.last; say(part, m, now); ', to: '' },
];

const run = n => new Promise(done => {
  const where = FAULTS[n - 1].in, out = [], child = spawn('npx', ['playwright', 'test', 'lib-dial', '--project', 'chromium', where ? '--grep' : '--grep-invert', LOOKS, '--workers', '1', '--max-failures', '1', '--timeout', '15000', '--reporter', 'json', '--output', `/tmp/dial-fault-${n}`], { cwd: fileURLToPath(new URL('../../../ui/', import.meta.url)), env: { ...process.env, FORCE_COLOR: '0', FAULT: String(n) } });
  child.stdout.on('data', d => out.push(d));
  child.on('close', () => {
    const red = []; let ran = false; const walk = s => { for (const x of s.specs ?? []) for (const { status, error } of x.tests.flatMap(t => t.results)) { if (status === 'passed') ran = true; if (status === 'failed' || status === 'timedOut') red.push([x.title, error?.message ?? '']); } (s.suites ?? []).forEach(walk); };
    try { walk(JSON.parse(Buffer.concat(out).toString())); } catch { /* nothing ran */ }
    // a page that does not start, or a fault that finds nothing to change, is no proof: only an expectation that failed is one
    if (/expect\(/.test(red[0]?.[1] ?? '')) ran = true; else red.length = 0;
    done([n, red[0]?.[0], !ran]);
  });
});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).map(Number), list = FAULTS.map((_, i) => i + 1).filter(n => !only.length || only.includes(n)), found = [];
  await Promise.all(Array.from({ length: 4 }, async () => { while (list.length) found.push(await run(list.shift())); }));
  for (const [n, red, none] of found.sort((a, b) => a[0] - b[0])) console.log(`${String(n).padStart(2)} ${red ? 'found' : none ? 'THE TESTS DID NOT RUN' : 'NOT FOUND'}  ${FAULTS[n - 1].name}${red ? `\n     by: ${red}` : ''}`);
  const good = found.filter(f => f[1]).length;
  console.log(`${good} of ${found.length} found`);
  process.exitCode = good === found.length ? 0 : 1;
}
