// The looks of the board, from their folders, in the order of the board: a new folder is in the tests with no change here.
import { readFileSync, readdirSync } from 'node:fs';

const FRONTS = new URL('../fronts/', import.meta.url), FIRST = ['esc', 'ram'];
const found = readdirSync(FRONTS, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort();
export const MODES = ['light', 'dark'];
export const LOOKS = [...FIRST, ...found.filter(n => !FIRST.includes(n))];
/** What the app.toml of a look says is drawn for the gallery. */
export const drawnNew = (look: string) => {
  const text = readFileSync(new URL(`${look}/app.toml`, FRONTS), 'utf8').split('[new]')[1].split('\n[')[0];
  const list = (name: string) => [...(text.match(new RegExp(`${name} = \\[([^\\]]*)\\]`))?.[1] ?? '').matchAll(/"([^"]+)"/g)].map(m => m[1]);
  return { modes: list('modes'), parts: list('parts') };
};
