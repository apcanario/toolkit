// Made by ui/types.mjs from instruments/ladder.json. Do not edit.
import type { OneOf, Id, Role } from '../core.js';
export type LadderStage = { id: Id, name: string, about?: string, text?: string, asks?: (string | { text: string, done?: boolean, href?: string })[], role?: Role };
export type LadderWords = { done: string, now: string, next: string, later: string, here: string, start: string, end: string, asks: string, met: string, ready: string, open: string, before: string, after: string };
/** before the change; preventDefault() keeps it. { phase: "open", id, on, by } for a tap on a stage, { phase: "go", id, from, by } for the way to the one before or after. by: hand, key */
export type LadderDetail = OneOf<
  | { phase: 'open', id: string, on: boolean, by: 'hand' | 'key' }
  | { phase: 'go', id: Id, from: Id, by: 'hand' | 'key' }
>;
declare module '../core.js' {
  interface Parts { 'ladder': { element: HTMLElement, detail: LadderDetail } }
}
export declare const WORDS: LadderWords;
/** fill(part, data): the data; the same call again brings other data, and what is open stays */
export declare const fill: (part: Element, data: { stages: LadderStage[], at?: Id | null, open?: Id, words?: Partial<LadderWords> }) => void;
/** stand(part, id): where the person stands now; null: before the first one. No event */
export declare const stand: (part: Element, id: Id | null) => void;
/** open(part, id), close(part): no event */
export declare const open: (part: Element, id: Id) => void;
/** open(part, id), close(part): no event */
export declare const close: (part: Element) => void;
/** opened(part): the id that is open, or null */
export declare const opened: (part: Element) => string | null;
export {};
