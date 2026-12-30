// Made by ui/types.mjs from instruments/bands.json. Do not edit.
import type { OneOf } from '../core.js';
export type BandsNote = { strength: number, by: string, time?: number };
export type BandsLook = { hit?(field: HTMLElement, note: BandsNote, still: boolean): void };
/** { value, strength, by, item } in the task of the input, before the hit is shown; preventDefault() keeps it from the screen. by: hand (a finger comes down), slide (it comes into the next field), key or click (a screen reader). strength: .75 for all of them */
export type BandsDetail = OneOf<
  | { value: string, strength: number, by: 'hand' | 'slide' | 'key' | 'click', item: HTMLElement }
>;
declare module '../core.js' {
  interface Parts { 'bands': { element: HTMLElement, detail: BandsDetail } }
}
/** play(part, value, strength): a note of the app itself: drawn, and no event */
export declare const play: (part: Element, value: string | Element, strength?: number) => void;
/** wear(part, look): the drawing of a look: { hit(field, note, still) }; gives back off() */
export declare const wear: (part: Element, look: BandsLook) => () => void;
/** fieldsOf(part), isStill(part): for a look */
export declare const fieldsOf: (part: Element) => HTMLElement[];
/** fieldsOf(part), isStill(part): for a look */
export declare const isStill: (part: Element) => boolean;
export {};
