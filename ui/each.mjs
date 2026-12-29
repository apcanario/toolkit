// One file for each component: ui/each/<name>.json says what the lists of all components said before, so a new component changes no file that the others need, and a pull request that adds one starts its tests (touched.mjs).
// A line in one of the old lists still works. The keys: ui/lib/README.md, "A new component". The same reader for the board and the site: gallery/board_each.py.
// Beside it, when the check asks more of it than of all: <name>.check.mjs (in Node, with pictures) and <name>.page.js (in the browser: what the first one calls with tab.do).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { staysIn } from './touched.mjs';

const UI = fileURLToPath(new URL('.', import.meta.url));
/** Which lists a component can stand in with `is`: the names of the constants in front-check.mjs and front-check-page.js, and `late`: it waits with its drawing until a person comes near (tests/other-width.ts). */
export const IS = ['room', 'modal', 'layer', 'pick', 'fits', 'hangs', 'late'];
const KEYS = ['word', 'height', 'states', 'takes', 'is', 'opens', 'unseen', 'made_of', 'undrawn', 'tile', 'one', 'place', 'by_script', 'away', 'search', 'access', 'planted'];

/** { component: what its file says }, from A to Z. A key that nobody reads is a mistake, and it is said here. */
export function each(ui = UI) {
  const dir = join(ui, 'each'), out = {};
  for (const file of existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.json')).sort() : []) {
    const name = file.slice(0, -5), own = JSON.parse(readFileSync(join(dir, file), 'utf8')), wrong = Object.keys(own).filter(k => !KEYS.includes(k)), list = (own.is ?? []).filter(n => !IS.includes(n));
    if (wrong.length || list.length) throw new Error(`ui/each/${file}: nobody reads ${[...wrong, ...list.map(n => `"${n}" in "is"`)].join(', ')}`);
    // these are asked on the page of every component, and a pull request that changes this file looks at this one alone: so each can match only it, or what stands in it
    for (const key of ['unseen', 'away', 'by_script']) for (const one of [own[key] ?? []].flat()) if (!staysIn(`${one} { x: y }`, name)) throw new Error(`ui/each/${file}, ${key}: ${one} can match what is not in this component. Begin each selector with [data-part="${name}"]`);
    if (/[{}@]|\/\*/.test(own.place ?? '')) throw new Error(`ui/each/${file}, place: declarations alone`);
    if (!own.takes && /\b(?:hover|focus|pressed)\b/.test(own.states)) throw new Error(`ui/each/${file} does not say "takes", and its states are those of a control: they would not be looked at`);
    for (const key of ['word', 'height', 'states', 'undrawn']) if (!(key in own)) throw new Error(`ui/each/${file} does not say "${key}"`);
    out[name] = own;
  }
  return out;
}
/** What the looks do not draw yet: ui/lib/undrawn.json, and the looks that a component names in its own file. */
export function undrawn(ui = UI) {
  const { looks } = JSON.parse(readFileSync(join(ui, 'lib/undrawn.json'), 'utf8'));
  for (const [name, own] of Object.entries(each(ui))) for (const look of own.undrawn) (looks[look] ??= []).push(name);
  return looks;
}
/** PRESS in a list of states: what each button has. */
const PRESS = ['hover', 'focus', 'pressed'];
export const takes = own => Object.fromEntries(Object.entries(own.takes ?? {}).map(([el, states]) => [el, states.flatMap(s => s === 'PRESS' ? PRESS : [s])]));
