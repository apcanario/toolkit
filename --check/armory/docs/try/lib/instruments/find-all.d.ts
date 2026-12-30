// Made by ui/types.mjs from instruments/find-all.json. Do not edit.
import type { OneOf, Id, Plural } from '../core.js';
export type FindFilters = { [filter: string]: string[] };
export type FindRow = { id: Id, title: string, kind?: string, place?: string, date?: string };
export type FindGroup = { id: Id, name: string, total: number, rows: FindRow[], said?: Plural, folded?: boolean };
export type FindAnswer = { groups: FindGroup[], lost?: string[] };
export type FindWords = { lang: string, hint: string, none: string, alone: string, one: string, lost: string, rest: string, failed: string, ready: string, more: string, most: string, filters: string, on: Plural, any: string };
/** before the change; preventDefault() keeps it. { phase: "look", words, filters, by }: a person looks for other words, or with another filter. { phase: "open", id, group, by }: a tap on a row; the app opens the thing. { phase: "close", by }: Escape in an empty field. by: hand, key */
export type FindAllDetail = OneOf<
  | { phase: 'look', words: string, filters: FindFilters, by: 'hand' | 'key' }
  | { phase: 'open', id: string, group: string, by: 'hand' | 'key' }
  | { phase: 'close', by: 'key' }
>;
declare module '../core.js' {
  interface Parts { 'find-all': { element: HTMLElement, detail: FindAllDetail } }
}
export declare const WORDS: FindWords;
/** fill(part, data): the same call again keeps the words, the filters and what is folded */
export declare const fill: (part: Element, data: { find: (words: string, filters: FindFilters, limit: number) => FindAnswer | PromiseLike<FindAnswer>, examples?: string[], filters?: { id: string, name: string, choices: { id: string, name: string }[], one?: boolean }[], ready?: number, words?: Partial<FindWords> }) => void;
/** ready(part, at): how much of the data is there; with 1 the words are looked for */
export declare const ready: (part: Element, at: number) => void;
/** seek(part, words): other words, by the app; no event */
export declare const seek: (part: Element, words: string) => void;
/** back(part): after the thing is closed: the same row has the focus, at the same height */
export declare const back: (part: Element) => void;
/** state(part): { words, filters } */
export declare const state: (part: Element) => { words: string, filters: FindFilters };
/** terms(words): what is looked for, as a list; words in quotes are one */
export declare const terms: (words: string) => string[];
/** fits(words): a test for a text: all of it is in it, without accents and capitals */
export declare const fits: (words: string) => (text: string) => boolean;
export {};
