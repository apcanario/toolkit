// Made by ui/types.mjs from instruments/glossary.json. Do not edit.
import type { OneOf, Id, Plural } from '../core.js';
export type GlossaryTerm = { id?: Id, term: string, reading?: string, meaning: string, group?: Id, also?: string[], lang?: string };
export type GlossaryWords = { search: string, left: Plural, found: Plural, none: string, hint: string, all: Plural, empty: string, order: string, group: string, letter: string, strip: string, to: string };
/** before the change; preventDefault() keeps all as it is. { phase: "find", text, left, ids }, { phase: "go", to }, { phase: "by", by } */
export type GlossaryDetail = OneOf<
  | { phase: 'find', text: string, left: number, ids: string[] }
  | { phase: 'go', to: string }
  | { phase: 'by', by: 'group' | 'letter' }
>;
declare module '../core.js' {
  interface Parts { 'glossary': { element: HTMLElement, detail: GlossaryDetail } }
}
export declare const WORDS: GlossaryWords;
/** fill(part, data): the terms; the same call again, also in another language, keeps the search, the order, the place and the focus */
export declare const fill: (part: Element, data: { terms: GlossaryTerm[], groups?: { id: Id, name: string, lang?: string }[], lang?: string, termLang?: string, readingLang?: string, by?: 'group' | 'letter', text?: string, level?: number, words?: Partial<GlossaryWords> }) => void;
/** show(part, id): brings a term into view, with the focus on it; a search that hides it ends. false: it is not there */
export declare const show: (part: Element, id: Id) => boolean;
/** choose(part, { text, by }): a search and an order, with no event */
export declare const choose: (part: Element, to: { text?: string, by?: 'group' | 'letter' }) => void;
export {};
