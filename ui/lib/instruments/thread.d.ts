// Made by ui/types.mjs from instruments/thread.json. Do not edit.
import type { OneOf, Id, Role, Plural } from '../core.js';
export type ThreadItem = { id: Id, date: string, name: string, group: Id, weight?: number };
export type ThreadWords = { lang: string, things: Plural, more: Plural, year: string, about: string, some: string, day: string, item: string, gap: Plural };
/** before the change; preventDefault() keeps it from the screen. { phase: "open", year, on, by }, { phase: "choose", id, item, by }, { phase: "order", order, by }. by: hand, key */
export type ThreadDetail = OneOf<
  | { phase: 'open', year: number, on: boolean, by: 'hand' | 'key' }
  | { phase: 'choose', id: Id, item: ThreadItem, by: 'hand' | 'key' }
  | { phase: 'order', order: 'back' | 'start', by: 'hand' | 'key' }
>;
declare module '../core.js' {
  interface Parts { 'thread': { element: HTMLElement, detail: ThreadDetail } }
}
export declare const WORDS: ThreadWords;
/** fill(part, { items, groups, order, words }): the data; the same call again brings other data, and what is open and chosen stays */
export declare const fill: (part: Element, data: { items: ThreadItem[], groups?: { id: Id, name: string, role?: Role }[], order?: 'back' | 'start', words?: Partial<ThreadWords> }) => void;
/** open(part, year, on): opens a year, or closes it with false; no event */
export declare const open: (part: Element, year: number, on?: boolean) => void;
/** select(part, id): a day is the chosen one, and its year is open; null: none. No event */
export declare const select: (part: Element, id: Id | null) => void;
/** order(part, way): "back" or "start"; no event */
export declare const order: (part: Element, way: 'back' | 'start') => void;
/** opened(part): the years that are open */
export declare const opened: (part: Element) => number[];
export {};
