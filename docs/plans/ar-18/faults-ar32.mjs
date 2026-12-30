// Faults of AR-32 (stack, grid, prose): each is put into its file of ui/lib/, and tests/lib-page-layout.spec.ts must be red. The file comes back.
// node docs/plans/ar-18/faults-ar32.mjs   exit 0: each fault was found
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const UI = new URL('../../../ui/', import.meta.url);
const FAULTS = [
  { file: 'stack.css', from: 'flex-wrap: wrap; ', to: '', name: 'a row does not go on in a new line' },
  { file: 'stack.css', from: 'flex-direction: row;', to: 'flex-direction: row-reverse;', name: 'a row stands against the order of the markup' },
  { file: 'stack.css', from: ':where(:not(dialog, [popover]))', to: '*', name: 'a dialog in a stack loses its place' },
  { file: 'grid.css', from: 'minmax(min(100%, 16em), 1fr)); min-width', to: 'minmax(16em, 1fr)); min-width', name: 'a column is wider than a narrow grid' },
  { file: 'stack.css', from: 'flex: 1 1 16em;', to: '', name: 'a size container in a row has no width' },
  { file: 'grid.css', from: 'grid-column: 1 / -1;', to: '', name: 'a wide cell is one column' },
  { file: 'draw/grid.css', from: '[data-part="grid"] { gap', to: '[data-part="grid"] { padding-inline-start: 2000px; gap', name: 'the grid goes out of the window' },
  { file: 'draw/stack.css', from: 'width: 0; height: auto;', to: 'width: 100%; height: 0;', name: 'the line of a row lies flat' },
  { file: 'draw/prose.css', from: ':is(ul, ol):not([data-el], [data-part="prose"] [data-part]:not([data-part="prose"], [data-part="stack"], [data-part="grid"]) *:not(:where([data-part]:not([data-part="prose"], [data-part="stack"], [data-part="grid"]) [data-part="prose"] *)), :where([data-part="prose"] [data-part]:not([data-part="prose"], [data-part="stack"], [data-part="grid"]) [data-part="prose"] [data-part]:not([data-part="prose"], [data-part="stack"], [data-part="grid"]) *))', to: ':is(ul, ol)', name: 'a list in a component in the text is redrawn' },
  { file: 'draw/prose.css', from: 'font-size: calc(var(--a-size) * 1.35);', to: 'font-size: var(--a-size);', name: 'a second heading is no larger than the text' },
  { file: 'prose.css', from: 'overflow-wrap: break-word; }', to: '}', name: 'a long word does not break' },
  { file: 'draw/prose.css', from: 'text-decoration: underline;', to: 'text-decoration: none;', name: 'a link is told by colour alone' },
];

let missed = 0;
for (const { file, from, to, name } of FAULTS) {
  const path = new URL(`lib/${file}`, UI), text = readFileSync(path, 'utf8');
  if (!text.includes(from)) throw new Error(`the fault "${name}" finds nothing to change in ${file}`);
  let red = false;
  try {
    writeFileSync(path, text.replace(from, () => to));
    red = spawnSync('npx', ['playwright', 'test', 'lib-page-layout', '--project', 'chromium'], { cwd: fileURLToPath(UI), stdio: 'ignore' }).status !== 0;
  } finally { writeFileSync(path, text); }
  console.log(`${red ? 'found ' : 'MISSED'} ${name}`); missed += !red;
}
console.log(`${FAULTS.length - missed} of ${FAULTS.length} planted faults found`);
process.exit(missed ? 1 : 0);
