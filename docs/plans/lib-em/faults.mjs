#!/usr/bin/env node
// Planted faults in the parts beside the switchboard: each must make a test of ui/tests/lib-beside.spec.ts red.
//   node docs/plans/lib-em/faults.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file of ui/lib/, and what stands there instead. `test`: the tests that can see it. */
export const FAULTS = [
  { name: 'a slider with no data-ticks is held too', file: 'slider.js', from: "return part?.hasAttribute('data-ticks') && named", to: 'return part && named', test: 'no data-ticks' },
  { name: 'the step is not read before a key', file: 'slider.js', from: 'keydown: read,', to: '', test: 'slider with ticks' },
  { name: 'held stays when the finger leaves', file: 'slider.js', from: 'pointerup: letGo,', to: '', test: 'slider with ticks' },
  { name: 'a refused tick stays', file: 'tick-row.js', from: "() => end(false)", to: '() => end(true)', test: 'tick row' },
  { name: 'the first tap decides, not the last', file: 'tick-row.js', from: 'if (under.count !== mine) return;', to: '', test: 'tick row' },
  { name: 'the row in the hand moves, and the focus goes', file: 'edit-list.js', from: 'if (at && root.activeElement !== at) at.focus({ preventScroll: true });', to: 'root.activeElement?.blur();', test: 'list to edit' },
  { name: 'a refused remove does not come back', file: 'edit-list.js', from: 'if (v === false) refused(); }, refused);', to: '}, () => {});', test: 'goes back' },
  { name: 'the focus is lost with the button of the rest', file: 'grouped-list.js', from: 'if (go) lead();', to: 'if (go) {}', test: 'grouped list' },
  { name: 'the click at the end of a hold is a tap', file: 'long-press.js', from: 'e.preventDefault(); e.stopImmediatePropagation();', to: '', test: 'long press' },
  { name: 'a finger that moves is a hold', file: 'long-press.js', from: '> STILL) stop();', to: '> 1e9) stop();', test: 'long press' },
  { name: 'words that are a part of a pixel too wide', file: 'fit.js', from: 'return words.getBoundingClientRect().width > place * scale + 0.01;', to: 'return false;', test: 'fitted words' },
  { name: 'the touch that brings the controls back sends them away again', file: 'hidden-controls.js', from: 'else if (!e.target.closest(KEEPS))', to: 'if (!e.target.closest(KEEPS))', test: 'hidden controls' },
  { name: 'data-keep keeps nothing', file: 'hidden-controls.js', from: ', [data-keep]', to: '', test: 'hidden controls' },
  { name: 'the first phase of a run is a change', file: 'instruments/breath-ring.js', from: 'if (m.key !== null) send', to: 'send', test: 'breath ring' },
  { name: 'a ring at rest runs frames', file: 'instruments/breath-ring.js', from: "write(named(part, 'text'), now.text ?? ''); return; }", to: "write(named(part, 'text'), now.text ?? ''); m.raf = requestAnimationFrame(() => frame(part)); return; }", test: 'breath ring' },
  { name: 'out to the gap and back is a new hit', file: 'instruments/bands.js', from: 'if (field && field !== finger.last)', to: 'if (field)', test: 'bands: a tap' },
  { name: 'high and low change places for the keys', file: 'instruments/bands.js', from: 'ArrowUp: i - 1, ArrowRight: i - 1, ArrowDown: i + 1', to: 'ArrowUp: i + 1, ArrowRight: i + 1, ArrowDown: i - 1', test: 'bands: keys' },
  { name: 'the lowest field is as high as the others', file: 'instruments/bands.css', from: 'flex: 1.5;', to: 'flex: 1;', test: 'bands: a tap' },
  { name: 'a scene that throws is tried again in each frame', file: 'instruments/scenes.js', from: 'failed.add(f.name); ', to: '', test: 'scenes' },
  { name: 'data-room="none" does nothing', file: 'instruments/handpan.css', from: '[data-room="none"] > *', to: '[data-room="nothing"] > *', test: 'handpan' },  { name: 'the touch that brings the controls back presses one', file: 'hidden-controls.js', from: 'e.preventDefault(); noClick(root);', to: 'e.preventDefault();', test: 'hidden controls' },
  { name: 'the controls go away under a finger', file: 'hidden-controls.js', from: '[...fingers.values()].includes(part) || ', to: '', test: 'hidden controls' },
  { name: 'a held key is not let go when the window loses the focus', file: 'edit-list.js', from: "globalThis.addEventListener?.('blur', () => { key = null; });", to: '', test: 'way up never' },
  { name: 'a key that goes up outside the root is not heard', file: 'edit-list.js', from: "globalThis.addEventListener?.('keyup', e => {", to: "document.querySelector('[data-part]').addEventListener('keyup', e => {", test: 'way up never' },
  { name: 'a key that is still held after another window removes a row', file: 'edit-list.js', from: "else key ??= '';", to: '', test: 'way up never' },
  { name: 'after the way back nobody looks at the values', file: 'core.js', from: "addEventListener('pageshow'", to: "addEventListener('pagehide'", test: 'away and back' },
];

const UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
/** [the number, was it found] */
const run = n => new Promise(done => {
  const child = spawn('npx', ['playwright', 'test', 'lib-beside', '--project', 'chromium', '--workers', '1', '--retries', '0', '--reporter', 'line', '-g', `in the document.*${FAULTS[n - 1].test}`], { cwd: UI, env: { ...process.env, FAULT: String(n) } });
  let text = ''; child.stdout.on('data', d => { text += d; }); child.stderr.on('data', d => { text += d; });
  child.on('close', code => done([n, code !== 0 && /\d+ failed/.test(text), !/\d+ (?:passed|failed)/.test(text)]));
});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).map(Number), list = FAULTS.map((_, i) => i + 1).filter(n => !only.length || only.includes(n)), found = [];
  await Promise.all(Array.from({ length: 4 }, async () => { while (list.length) found.push(await run(list.shift())); }));
  for (const [n, red, none] of found.sort((a, b) => a[0] - b[0])) console.log(`${String(n).padStart(2)} ${red ? 'found' : none ? 'THE TESTS DID NOT RUN' : 'NOT FOUND'}  ${FAULTS[n - 1].name}`);
  const good = found.filter(f => f[1]).length;
  console.log(`${good} of ${found.length} found`);
  process.exitCode = good === found.length ? 0 : 1;
}
