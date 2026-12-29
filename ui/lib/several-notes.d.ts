// Made by ui/types.mjs from parts/several-notes.json. Do not edit.
import type { OneOf } from './core.js';
/** {open: true, text, value}, then {open: false, why: 'action' | 'close' | 'time', value, note}, before the change; {all} before the rest opens or folds. preventDefault() keeps it as it is: a way back that takes time keeps its note, and away(note) takes it when it worked */
export type SeveralNotesDetail = OneOf<
  | { open: true, text: string, value?: string }
  | { open: false, why: 'action' | 'close' | 'time', value?: string, note: HTMLLIElement }
  | { all: boolean }
>;
declare module './core.js' {
  interface Parts { 'several-notes': { element: HTMLElement, detail: SeveralNotesDetail } }
}
/** note(part, words, {value, action, opener}): a new note; gives back its li, or null when the app said no or the section is out of the page. action: false with no way back */
export declare const note: (part: Element, words: string, how?: { value?: string, action?: boolean, opener?: HTMLElement | null }) => HTMLLIElement | null;
/** away(note): takes one away in code, when its words are not true any more. The app is not asked. On one that is closed already it does nothing */
export declare const away: (note: Element) => void;
export {};
