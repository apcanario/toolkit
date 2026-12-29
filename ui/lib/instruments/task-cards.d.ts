// Made by ui/types.mjs from instruments/task-cards.json. Do not edit.
import type { OneOf, Id, Role } from '../core.js';
export type TaskCard = { id: Id, name: string, length?: string, level?: number, tags?: string[], group?: Id, text?: string | string[], warnings?: string[], steps?: (string | { text: string, who?: string, length?: string })[], roles?: { name: string, does?: string, at: number }[], links?: { name: string, href: string }[] };
export type TaskWords = { step: string, key: string, steps: string, roles: string, warning: string, links: string };
/** before the change; preventDefault() keeps the card as it is. { phase: "open", id, on, by }. by: hand, key */
export type TaskCardsDetail = OneOf<
  | { phase: 'open', id: string, on: boolean, by: 'hand' | 'key' }
>;
declare module '../core.js' {
  interface Parts { 'task-cards': { element: HTMLElement, detail: TaskCardsDetail } }
}
export declare const WORDS: TaskWords;
/** fill(part, data): the data; the same call again brings other data, and what is open stays */
export declare const fill: (part: Element, data: { tasks: TaskCard[], groups?: { id: Id, name: string, role?: Role }[], levels?: string[], scale?: { name: string, about?: string }[], open?: Id[], words?: Partial<TaskWords> }) => void;
/** open(part, id, { near }): opens a card, no event. near: it comes to the top and has the focus */
export declare const open: (part: Element, id: Id, how?: { near?: boolean }) => void;
/** close(part, id): no event */
export declare const close: (part: Element, id: Id) => void;
/** opened(part): the ids that are open */
export declare const opened: (part: Element) => string[];
/** show(part, ids): only these are in the list; null: all */
export declare const show: (part: Element, ids: Iterable<Id> | null) => void;
export {};
