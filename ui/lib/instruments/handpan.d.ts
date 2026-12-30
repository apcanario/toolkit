// Made by ui/types.mjs from instruments/handpan.json. Do not edit.
import type { OneOf } from '../core.js';
export type HandpanNote = { strength: number, at?: { x: number, y: number }, by: string, time: number };
export type HandpanField = { el: HTMLElement, note: HandpanNote | undefined, level: number, down: boolean };
export type HandpanLook = { hit?(field: HTMLElement, note: HandpanNote, still: boolean): void, frame?(part: Element, fields: HandpanField[], still: boolean, now: number): unknown };
/** { value, strength, at: { x, y }, by, item } in the task of the input, before the hit is shown; preventDefault() keeps it from the screen. by: hand, slide, key or click (a screen reader). at: -1 to 1 from the centre of the field. strength: .8, a slide .75, a pen as hard as it presses */
export type HandpanDetail = OneOf<
  | { value: string, strength: number, at: { x: number, y: number }, by: 'hand' | 'slide' | 'key' | 'click', item: HTMLElement }
>;
declare module '../core.js' {
  interface Parts { 'handpan': { element: HTMLElement, detail: HandpanDetail } }
}
/** play(part, value, strength): a note of the app itself: drawn, and no event */
export declare const play: (part: Element, value: string | Element, strength?: number) => void;
/** wear(part, look): a drawing of your own, where the base draws none or another one is wanted (draw/handpan-ink.js): { hit(field, note, still), frame(part, fields, still, now) }, both optional; gives back off(). frame() that gives back false (no colours yet) is asked again in the next frame */
export declare const wear: (part: Element, look: HandpanLook | null) => () => void;
/** isStill(part): less motion: the system, or data-still on the part */
export declare const isStill: (part: Element) => boolean;
export {};
