// Made by ui/types.mjs from parts/undo.json. Do not edit.
import type { OneOf } from './core.js';
export type UndoStep = { words: string, back: () => unknown, forward: () => unknown };
/** {way: "back" or "forward", words}, at the part, before a step goes back or comes again. preventDefault() keeps it as it is */
export type UndoDetail = OneOf<
  | { way: 'back' | 'forward', words?: string }
>;
declare module './core.js' {
  interface Parts { 'undo': { element: HTMLElement, detail: UndoDetail } }
}
/** did(el, {words, back, forward}): the app did something. words: what it was, "Move the title". back() takes it back, forward() does it again; each can give a promise. One that throws, that fails or that gives false did not work, and the step stays where it was. After it nothing can come again of what went back before. A call from inside a back() or a forward() is no new step up to its first await. After that nobody can tell it from a thing that a person did meanwhile, so do not call it there */
export declare const did: (el: Element, step: UndoStep) => void;
/** back(el), forward(el): one step, as the button does it: for an item of a menu or a tool of a toolbar. Gives true, false, or a promise of it */
export declare const back: (el: Element) => boolean | Promise<boolean>;
/** back(el), forward(el): one step, as the button does it: for an item of a menu or a tool of a toolbar. Gives true, false, or a promise of it */
export declare const forward: (el: Element) => boolean | Promise<boolean>;
/** clear(el): another piece of work is there: no step is left */
export declare const clear: (el: Element) => void;
/** stepsOf(el): {back, forward}: the words of the steps, the next one first */
export declare const stepsOf: (el: Element) => { back: string[], forward: string[] };
export {};
