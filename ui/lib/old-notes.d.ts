// Made by ui/types.mjs from parts/old-notes.json. Do not edit.
import type { OneOf } from './core.js';
/** at the box: {open: true}, and {open: false, seen} before it closes: the values of the new ones that were in view, and nothing for one with no value. Keep them, or they are new again the next day. preventDefault() stops the opening; a close cannot be stopped. At the part: {came: true, text, value}, before a note of data-takes is kept. e.detail.value can get a value there, for a toast gives none. preventDefault() leaves it out */
export type OldNotesDetail = OneOf<
  | { open: true }
  | { open: false, seen: string[] }
  | { came: true, text: string, value?: string }
> & { value?: string };
declare module './core.js' {
  interface Parts { 'old-notes': { element: HTMLElement, detail: OldNotesDetail } }
}
/** add(el, text, {value, kind, when}): one more, new, on top. when is a Date, now with none. Gives back its li, for a link of the app in it; null with data-controlled */
export declare const add: (el: Element, text: string, how?: { value?: string, kind?: 'success' | 'warning' | 'fault' | 'info' | 'work', when?: Date }) => HTMLLIElement | null;
/** drop(el, value): takes the notes with this value out: what they say is not true any more */
export declare const drop: (el: Element, value: string) => void;
export {};
