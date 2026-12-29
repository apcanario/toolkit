// The looks of the board, from their folders, in the order of the board: a new folder is in the tests with no change here.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { EACH } from './each';
import { answer } from '../touched.mjs';

const ORDER = JSON.parse(readFileSync(new URL('../gallery/board.json', import.meta.url), 'utf8')) as { looks: string[]; concepts: string[]; starters: string[]; parts: string[]; form: Record<string, string>; desk: Record<string, string>; few: string[] };
const folder = (name: string) => new URL(`../${name}/`, import.meta.url);
const inside = (name: string, places: string[]) => { const found = readdirSync(folder(name), { withFileTypes: true }).filter(e => e.isDirectory() && !ORDER.starters.includes(e.name)).map(e => e.name).sort(); return [...places.filter(n => found.includes(n)), ...found.filter(n => !places.includes(n))]; };
export const MODES = ['light', 'dark'];
export const PARTS = ORDER.parts;
/** The tiles of the group "Form", each with its words. */
export const FORM = ORDER.form;
/** The parts of a desktop app: a look can wait with its drawing (ui/lib/undrawn.json), and its tile says so. */
const ALL_DESK: Record<string, string> = { ...ORDER.desk, ...Object.fromEntries(Object.entries(EACH).map(([n, own]) => [n, own.word])) };
/** The board has three pages. A tile costs time in each test that opens it, so a test takes the one that has what it looks at:
    WHOLE: it asks each tile. Main has all of them there. A pull request has those that it reaches and those of FEW: the others are as on main, and main asks them (reached.ts builds that page).
    FEW: it asks the board itself, the parts of the grid, the tiles of "Form" or an instrument, and no part of a desktop app by its name. All CSS and all scripts are there, and `few` of board.json as tiles: a new component changes nothing in the time of these tests. */
const now = answer(), out = (path: string) => new URL(`../gallery/out/${path}`, import.meta.url).href;
export const REACHED = now.all ? '' : 'reached/', WHOLE = out(`${REACHED}switchboard.html`), FEW = out('few/switchboard.html');
export const DESK: Record<string, string> = Object.fromEntries(Object.entries(ALL_DESK).filter(([n]) => now.all || ORDER.few.includes(n) || now.parts.includes(n)));
/** How many parts the board has: those of the grid, and the tiles of "Form" that have a contract, and those of a desktop app. */
const NATIVE = [...PARTS, ...Object.keys(FORM).filter(n => existsSync(new URL(`../lib/parts/${n}.json`, import.meta.url))), ...Object.keys(ALL_DESK)];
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
