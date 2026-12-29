// What each component says of itself (ui/each/<name>.json), for the tests that go over all of them: nothing here names one.
import { existsSync } from 'node:fs';
import { each } from '../each.mjs';

type Own = { word: string; is?: string[]; undrawn: string[]; by_script?: string; away?: string; planted?: [string, string[], [string, string | null, string][], string[]][] };
export const EACH = each() as Record<string, Own>;
const has = (name: string, kind: string) => existsSync(new URL(`../lib/${name}.${kind}`, import.meta.url));
/** Those that stand in this markup, for the page of the tests of a desktop app: their scripts and their layouts. The page of the others does not get them. */
export const inMarkup = (html: string, kind: 'js' | 'css') => Object.keys(EACH).filter(n => html.includes(`data-part="${n}"`) && has(n, kind));
/** One selector for all that say something under `key`, or one that nothing is. */
export const selector = (key: 'by_script' | 'away') => Object.values(EACH).map(own => own[key]).filter(Boolean).join(', ') || ':not(*)';
