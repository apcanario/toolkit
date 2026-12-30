// Made by ui/types.mjs from parts/dialog.json. Do not edit.
import type { OneOf } from './core.js';
export type DialogWords = { title: string, close: string, text?: string, act?: string, danger?: boolean, question?: boolean, cross?: string, wide?: 'small' | 'large' | 'huge' | 'full', id?: string, body?: Node | Node[] };
/** {open: true, item: the opener} before it opens, {open: false} before it closes, by a button, Escape or a click beside it. preventDefault() stops it. Chrome closes at a second Escape with no other press between */
export type DialogDetail = OneOf<
  | { open: true, item: HTMLElement }
  | { open: false }
>;
declare module './core.js' {
  interface Parts { 'dialog': { element: HTMLDialogElement, detail: DialogDetail } }
}
/** show(el, opener): opens it, for a person who pressed opener or for your own code */
export declare const show: (el: HTMLDialogElement, opener?: Element | null) => void;
/** make(words): a dialog from words alone, with this markup, for you to put into the page: title and close, the words of the button that changes nothing. Optional: text; act, the words of the button that does it, and danger when it destroys; question, that must be answered; cross, the name of a close button in the head; wide, as data-wide; id; body, elements of your own after the text. Each word goes in as text, never as HTML. The words are read one time: for others write into the element, or make a new one */
export declare const make: (words: DialogWords) => HTMLDialogElement;
export {};
