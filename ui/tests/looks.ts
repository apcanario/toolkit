// The looks of the board, from their folders, in the order of the board: a new folder is in the tests with no change here.
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const ORDER = JSON.parse(readFileSync(new URL('../gallery/board.json', import.meta.url), 'utf8')) as { looks: string[]; concepts: string[]; starters: string[]; parts: string[]; form: Record<string, string> };
const folder = (name: string) => new URL(`../${name}/`, import.meta.url);
const inside = (name: string, places: string[]) => { const found = readdirSync(folder(name), { withFileTypes: true }).filter(e => e.isDirectory() && !ORDER.starters.includes(e.name)).map(e => e.name).sort(); return [...places.filter(n => found.includes(n)), ...found.filter(n => !places.includes(n))]; };
export const MODES = ['light', 'dark'];
export const PARTS = ORDER.parts;
/** The tiles of the group "Form", each with its words. */
export const FORM = ORDER.form;
/** The parts of a desktop app: a look can wait with its drawing (ui/lib/undrawn.json), and its tile says so. */
export const DESK: Record<string, string> = ORDER.desk;
/** How many parts the board has: those of the grid, and the tiles of "Form" that have a contract, and those of a desktop app. */
const NATIVE = [...PARTS, ...Object.keys(FORM).filter(n => existsSync(new URL(`../lib/parts/${n}.json`, import.meta.url))), ...Object.keys(DESK)];
export const COUNT = NATIVE.length;
/** How many parts of the library the board shows, with those that its script puts in. */
const played = (n: string) => [...readFileSync(new URL(`../lib/instruments/${n}.html`, import.meta.url), 'utf8').matchAll(/data-part="([\w-]+)"/g)].map(m => m[1]);
export const SHOWN = new Set([...NATIVE, ...(ORDER as any).instruments.flatMap(played)]).size;
/** The looks of real apps, the playground systems, and all of them as the switches have them. */
export const APPS = inside('fronts', ORDER.looks), CONCEPTS = inside('concepts', ORDER.concepts);
export const LOOKS = [...APPS, ...CONCEPTS];
/** What the app.toml of a look says is drawn for the gallery. */
export const drawnNew = (look: string) => {
  const text = readFileSync(new URL(`${look}/app.toml`, folder(CONCEPTS.includes(look) ? 'concepts' : 'fronts')), 'utf8').split('[new]')[1].split('\n[')[0];
  const list = (name: string) => [...(text.match(new RegExp(`${name} = \\[([^\\]]*)\\]`))?.[1] ?? '').matchAll(/"([^"]+)"/g)].map(m => m[1]);
  return { modes: list('modes'), parts: list('parts') };
};
