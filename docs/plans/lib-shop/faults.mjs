#!/usr/bin/env node
// Planted faults in tiles and gallery: each must make a test of ui/tests/lib-shop.spec.ts red.
//   node docs/plans/lib-shop/faults.mjs [n...]     exit 1 when a fault is not found     VERIFY_CHROMIUM: another Chromium
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** Each: a text in a file, and what stands there instead. `file`: in ui/lib/, or in the page (shop.html), where the change is made in each look. `test`: the tests that can see it. */
export const FAULTS = [
  { name: 'two panels are open', file: 'tiles.js', from: "set(other, 'aria-expanded', open && other === tile)", to: "other === tile && set(other, 'aria-expanded', open)", test: 'tiles: one is open' },
  { name: 'a panel that closes does not give the focus back', file: 'tiles.js', from: 'if (!open && (go || isControlled(el))) tile.focus();', to: '', test: 'tiles: one is open' },
  { name: 'the close button of a sheet in a panel closes the panel too', file: 'tiles.js', from: '[data-part="sheet"], [data-part="toast"], ', to: '', test: 'tiles: Escape' },
  { name: 'one Escape closes the sheet and the panel behind it', file: 'tiles.js', from: " || root.querySelector('dialog:modal')", to: '', test: 'tiles: Escape' },
  { name: 'Escape in the menu of the app closes the panel too', file: 'tiles.js', from: ' || e.defaultPrevented', to: '', test: 'tiles: Escape' },
  { name: 'Escape in a word that is being written closes the panel', file: 'tiles.js', from: ' || e.isComposing', to: '', test: 'tiles: Escape' },
  { name: 'of two parts the first one closes, not the one with the focus', file: 'tiles.js', from: 'parts.find(p => p.contains(root.activeElement)) ?? ', to: '', test: 'tiles: Escape' },
  { name: 'the panel goes before its place has folded', file: 'tiles.js', from: 'if (!folds.length) {', to: 'if (true) {', test: 'tiles: a place that folds' },
  { name: 'a panel that folds shut can still be used', file: 'tiles.js', from: 'panel.inert = folds.length > 0;', to: '', test: 'tiles: a place that folds' },
  { name: 'a motion that never ends holds the panel', file: 'tiles.js', from: 'filter(a => a.effect?.getComputedTiming().endTime < Infinity)', to: 'filter(Boolean)', test: 'tiles: a place that folds' },
  { name: 'a tile that is off opens', file: 'tiles.js', from: 'isOff(tile) ? undefined : ', to: '', test: 'tiles: the app' },
  { name: 'the focus is lost when the app draws the part again', file: 'tiles.js', from: 'focused, now =>', to: 'false, now =>', test: 'tiles: the app' },
  { name: 'the words of the old picture stay', file: 'gallery.js', from: "picture.alt = item.dataset.alt ?? item.querySelector('img')?.alt ?? '';", to: '', test: 'gallery: a small one' },
  { name: 'the link stays with the old picture', file: 'gallery.js', from: 'if (full) full.href', to: 'if (!full) full.href', test: 'gallery: a small one' },
  { name: 'the choice of a size changes the picture', file: 'gallery.js', from: "named(el, 'choice') === e.target && ", to: '', test: 'gallery: a small one' },
  { name: 'of two fast taps the first one comes', file: 'gallery.js', from: 'if (!mine()) return;\n    const', to: 'const', test: 'gallery: it waits' },
  { name: 'a promise that fails keeps the picture away', file: 'gallery.js', from: 'then(come, come)', to: 'then(come, () => {})', test: 'gallery: it waits' },
  { name: 'a file that does not come: it says for ever that it changes', file: 'gallery.js', from: 'setTimeout(done, LATE);', to: '', test: 'gallery: it waits' },
  { name: 'the small pictures are as ragged as their files', file: 'shop.html', from: 'aspect-ratio: 1; object-fit: cover;', to: '', test: 'the page: ' },
  { name: 'the hidden picture shows', file: 'shop.html', from: '[hidden] { display: none !important; }', to: '', test: 'the page: ' },
  { name: 'the tiles go under each other', file: 'shop.html', from: 'repeat(3, minmax(0, 1fr)); align-content: start', to: 'minmax(0, 1fr); align-content: start', test: 'the page: ' },
  { name: 'the place does not fold, also with no less motion', file: 'shop.html', from: 'transition: grid-template-rows .35s', to: 'transition: none', test: 'the page is an app' },
];

const UI = fileURLToPath(new URL('../../../ui/', import.meta.url));
/** [the number, was it found, did the tests not run] */
const run = n => new Promise(done => {
  const child = spawn('npx', ['playwright', 'test', 'lib-shop', '--project', 'chromium', '--workers', '1', '--retries', '0', '--reporter', 'line', '--output', `../test-results/fault-${n}`, '-g', `(?<!in a shadow root › )${FAULTS[n - 1].test}`], { cwd: UI, env: { ...process.env, FAULT: String(n) } });
  let text = ''; child.stdout.on('data', d => { text += d; }); child.stderr.on('data', d => { text += d; });
  child.on('close', code => done([n, code !== 0 && /\d+ failed/.test(text) && !/finds nothing to change/.test(text), !/\d+ (?:passed|failed)/.test(text) || /finds nothing to change/.test(text)]));
});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).map(Number), list = FAULTS.map((_, i) => i + 1).filter(n => !only.length || only.includes(n)), found = [];
  await Promise.all(Array.from({ length: 4 }, async () => { while (list.length) found.push(await run(list.shift())); }));
  for (const [n, red, none] of found.sort((a, b) => a[0] - b[0])) console.log(`${String(n).padStart(2)} ${red ? 'found' : none ? 'THE TESTS DID NOT RUN' : 'NOT FOUND'}  ${FAULTS[n - 1].name}`);
  const good = found.filter(f => f[1]).length;
  console.log(`${good} of ${found.length} found`);
  process.exitCode = good === found.length ? 0 : 1;
}
