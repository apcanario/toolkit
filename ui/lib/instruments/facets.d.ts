// Made by ui/types.mjs from instruments/facets.json. Do not edit.
import type { OneOf, Id, Plural } from '../core.js';
export type FacetsState = { [group: string]: string | string[] };
export type FacetsCounts = { [group: string]: { [choice: string]: number } };
export type FacetsGroup = { id: Id, name: string, choices?: { id: Id, name: string }[], one?: boolean, every?: boolean, search?: boolean, any?: string };
export type FacetsItem = { id: Id, in?: { [group: string]: Id | Id[] }, text?: string };
export type FacetsWords = { lang: string, left: Plural, none: string, blank: string, any: string, item: string, empty: string, off: string, found: string, opener: Plural, see: Plural, clear: string, count: string };
/** one kind, before the change; preventDefault() keeps all as it is. { phase: "change", state, ids, left, group, choice, on, by }: the whole state, the ids and how many are left when the part counts, and what the person did. group: null is clear all. by: hand, key. What a person wrote and what was not told yet is in the same event */
export type FacetsDetail = OneOf<
  | { phase: 'change', state: FacetsState, ids?: Id[], left?: number, group: string | null, choice?: string | null, on?: boolean, by: 'hand' | 'key' }
>;
declare module '../core.js' {
  interface Parts { 'facets': { element: HTMLElement, detail: FacetsDetail } }
}
export declare const WORDS: FacetsWords;
/** fill(part, data): the groups and the things; the same call again keeps what is on, when it has no state */
export declare const fill: (part: Element, data: { groups: FacetsGroup[], items?: FacetsItem[], state?: FacetsState, left?: number, all?: number, counts?: FacetsCounts, words?: Partial<FacetsWords> }) => void;
/** choose(part, state): the whole state, by the app; no event. In the listener it wins over what the person did */
export declare const choose: (part: Element, state: FacetsState) => void;
/** count(part, { left, all, counts, state }): what the app counted, in the listener or later. With state, the one that it counted, an answer for an old state is left away */
export declare const count: (part: Element, answer: { left: number, all: number, counts?: FacetsCounts, state?: FacetsState }) => void;
/** state(part), ids(part): what is on; what is left */
export declare const state: (part: Element) => FacetsState;
/** state(part), ids(part): what is on; what is left */
export declare const ids: (part: Element) => Id[] | undefined;
/** write(state), read(groups, text): the state as the words of an address, and back. What the groups do not have is left away */
export declare const write: (state: FacetsState) => string;
/** write(state), read(groups, text): the state as the words of an address, and back. What the groups do not have is left away */
export declare const read: (groups: FacetsGroup[], text: string) => FacetsState;
export {};
