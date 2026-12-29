// Made by ui/types.mjs from parts/edit-list.json. Do not edit.
import type { OneOf } from './core.js';
/** { what, value, item (the row), until } before the change; preventDefault() keeps it as it is. what: rename ({ text, was }), move ({ from, to }), remove ({ from, by: "tap" or "empty" }), add ({ text }, with no row). The listener sets e.detail.until to the promise of its write: when that fails, or gives false, the row goes back to its place. Words that were typed stay in their field, and are sent again with the next change of it or with commit() */
export type EditListDetail = OneOf<
  | { what: 'rename', value: string, item: HTMLElement, text: string, was: string }
  | { what: 'move', value: string, item: HTMLElement, from: number, to: number }
  | { what: 'remove', value: string, item: HTMLElement, from: number, by: 'tap' | 'empty' }
  | { what: 'add', text: string }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'edit-list': { element: HTMLElement, detail: EditListDetail } }
}
/** read(part): [{ value, text }] in the order of the page, for an app that writes the whole list. In a listener: after the change, so from a microtask on */
export declare const read: (part: Element) => { value: string, text: string }[];
/** undo(part): the row that was removed last is there again, in its place, with the focus on its name. Gives back the row or null */
export declare const undo: (part: Element) => HTMLElement | null;
/** commit(part): sends the names that are changed and not left yet, when the app is put away */
export declare const commit: (part: Element) => void;
/** unsent(part): the fields of the names whose words the app does not have: changed and not left yet, or refused. An app that draws the list again leaves them alone, and does not close over them */
export declare const unsent: (part: Element) => HTMLInputElement[];
/** wrote(row, text): the app wrote a name itself */
export declare const wrote: (row: Element, text: string) => void;
export {};
