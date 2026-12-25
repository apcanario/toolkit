// The planted faults of the pads: each one is a small mistake in a file, and a test of ui/tests/lib-pads.spec.ts must be red with it.
//   node docs/plans/i3/faults.mjs        runs the behaviour tests one time for each fault, four at a time, and prints which test found it. A run ends at its first red test
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const JS = 'lib/instruments/touch-pad.js', FRAMES = 'lib/instruments/frames.js', CSS = 'lib/instruments/touch-pad.css', PAD = 'lib/instruments/touch-pad.html';
export const FAULTS = [
  { name: 'the event leaves in a later task', file: JS, from: "      tell(finger, 'move', 'hand', { x: clamp((e.clientX", to: "      const { clientX, clientY } = e; setTimeout(() => tell(finger, 'move', 'hand', { x: clamp((clientX - r.left) / r.width), y: clamp(1 - (clientY - r.top) / r.height) })); if (0) tell(finger, 'move', 'hand', { x: clamp((e.clientX" },
  { name: 'up is low', file: JS, from: 'y: clamp(1 - (e.clientY - r.top) / r.height) };', to: 'y: clamp((e.clientY - r.top) / r.height) };' },
  { name: 'a finger that leaves the pad goes over the end', file: JS, from: 'const clamp = v => Math.min(1, Math.max(0, v));', to: 'const clamp = v => v;' },
  { name: 'a finger that leaves the pad is up', file: JS, from: 'if (!e.buttons || !finger.part.isConnected) return lift(e);', to: 'if (!e.buttons || !finger.part.isConnected || !finger.part.contains(document.elementFromPoint(e.clientX, e.clientY))) return lift(e);' },
  { name: 'a second finger is not heard', file: JS, from: 'if (!surface?.contains(e.target) || e.button ||', to: 'if (!surface?.contains(e.target) || !e.isPrimary || e.button ||' },
  { name: 'a pad for one takes a second finger', file: JS, from: "if (slot < 0 && (taken.length || all(part, '[data-el=\"finger\"]').length)) return false;", to: '' },
  { name: 'a finger gets the number of one that is down', file: JS, from: 'findIndex((_, i) => !taken.includes(i))', to: 'findIndex((_, i) => i === taken.length % 4)' },
  { name: 'the value does not go home', file: JS, from: "part.dataset.release === 'home'", to: 'false' },
  { name: 'the values have no steps', file: JS, from: "return range.step === 'any' ? v :", to: 'return true ? v :' },
  { name: 'the lanes are upside down', file: JS, from: 'y = r.bottom - at * r.height;', to: 'y = r.top + at * r.height;' },
  { name: 'each move is a crossing', file: JS, from: 'crossed: !!lane && lane !== finger.lane', to: 'crossed: !!lane' },
  { name: 'a new chord does not reach the finger that is held', file: JS, from: 'if (was && !offPart(part)) for (const f of held)', to: 'if (false) for (const f of held)' },
  { name: 'the finger loses its height when the chord is another', file: JS, from: "tell(f, 'move', 'app', { x: f.x, y: f.y })", to: "tell(f, 'move', 'app', { x: f.x, y: middleOf(part, lane) })" },
  { name: 'the arrows up and down move x', file: JS, from: "ArrowUp: ['y', 1]", to: "ArrowUp: ['x', 1]" },
  { name: 'the focus stays on the axis that does not move', file: JS, from: 'if (range !== e.target) range.focus({ preventScroll: true });', to: '' },
  { name: 'the keys pass a lane', file: JS, from: 'Math.sign(by) * 3 : by)', to: 'Math.sign(by) * 3 : 2 * by)' },
  { name: 'a key that is held gives a finger that does not go up', file: JS, from: 'e.preventDefault(); if (!codes.size) letGo(); }', to: 'e.preventDefault(); codes.clear(); }' },
  { name: 'a lost focus leaves the finger down', file: JS, from: 'if (fingers.get(KEYS)?.part === part) letGo(); },', to: '},' },
  { name: 'the change of a screen reader is lost', file: JS, from: "if (!axis || isControlled(part)) return;", to: 'return;' },
  { name: 'the range does not say its words', file: JS, from: "if (said) set(range, 'aria-valuetext', said);", to: "if (false) set(range, 'aria-valuetext', said);" },
  { name: 'the names do not reach the ranges', file: JS, from: "give(range, 'aria-labelledby', idOf(label, root));", to: ';' },
  { name: 'both axes are tab stops', file: JS, from: "ranges.forEach((r, i) => set(r, 'tabindex', i ? -1 : 0));", to: "ranges.forEach(r => set(r, 'tabindex', 0));" },
  { name: 'the app cannot refuse', file: JS, from: 'if (!send(part, detail) && !isControlled(part)) return false;', to: 'send(part, detail);' },
  { name: 'the library writes where the app draws', file: JS, from: 'if (isControlled(part)) return true;', to: '' },
  { name: 'a pad that is off plays', file: JS, from: 'e.button || offPart(part)) return;\n      if (fingers', to: 'e.button) return;\n      if (fingers' },
  { name: 'the app takes the pad from the hand', file: JS, from: 'if (fingersOf(part).length) return;\n  if (x', to: 'if (x' },
  { name: 'less motion is not told to the look', file: FRAMES, from: 'low.matches || ', to: '' },
  { name: 'the frames go on at rest', file: JS, from: '|| down.length; });', to: '|| true; });' },
  { name: 'a drag scrolls the page', file: CSS, from: ' touch-action: none; }', to: ' }' },
  { name: 'the last lane keeps its light', file: JS, from: "else lane.removeAttribute('data-hit');", to: '' },
  { name: 'the part has no role', file: JS, from: "give(part, 'role', 'group');", to: '' },
  { name: 'a tap leaves the mark of the focus', file: JS, from: 'tapped = true;', to: '' },
  { name: 'the values stay with a finger that went up', file: JS, from: 'if (go && (home || left)) {', to: 'if (go && home) {' },
  { name: 'a wide lane is as high as two', file: JS, from: 'const WIDE = 3;', to: 'const WIDE = 2;' },
  { name: 'the lane of a note does not go halfway to the next', file: JS, from: '(at[i] + at[i + 1]) / 2', to: 'at[i]' },
  { name: 'the keys go to the middle of a lane and not to its note', file: JS, from: "if (lane.dataset.at !== undefined) return placeOf(named(part, 'y'), lane.dataset.at);", to: '' },
  { name: 'the lane of the keys has no mark', file: JS, from: "lane.toggleAttribute('data-chosen', lane === on)", to: 'on' },
  { name: 'an axis is not a range', file: PAD, from: '<input data-el="y" type="range"', to: '<input data-el="y" type="number"' },
  { name: 'after the way back nobody looks at the values', file: 'lib/core.js', from: "addEventListener('pageshow'", to: "addEventListener('pagehide'" },
  { name: 'a pad that is taken out under a finger says nothing', file: JS, from: '|| !part.isConnected) id === KEYS', to: '&& part.isConnected) id === KEYS' },
  { name: 'only the touch itself looks if the pad is there', file: JS, from: 'if (fingers.size) watch = requestAnimationFrame(gone);', to: '' },
  { name: 'PageDown does nothing', file: JS, from: ' PageDown: [axis, -10],', to: '' },
  { name: 'the space bar is no finger', file: JS, from: "if (!ways && e.key !== 'Enter' && e.key !== ' ') return;", to: "if (!ways && e.key !== 'Enter') return;" },
  { name: 'after stop() the frames of a finger go on', file: JS, from: '!globalThis[ROOTS].has(part.getRootNode()) || ', to: '' },
];

const run = n => new Promise(done => {
  const out = [], child = spawn('npx', ['playwright', 'test', 'lib-pads', '--project', 'chromium', '--grep-invert', 'all looks', '--workers', '1', '--max-failures', '1', '--timeout', '9000', '--reporter', 'json', '--output', `/tmp/pads-fault-${n}`], { cwd: fileURLToPath(new URL('../../../ui/', import.meta.url)), env: { ...process.env, FORCE_COLOR: '0', FAULT: String(n) } });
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
