// Made by ui/types.mjs from instruments/touch-pad.json. Do not edit.
import type { OneOf } from '../core.js';
export type PadFinger = { slot: number, x: number, y: number, lane: HTMLElement | null, by: string, since: number, turn: number };
export type PadMove = { phase: 'down' | 'move' | 'up', finger: number, x: number, y: number, at: { x: number, y: number }, lane: string | undefined, crossed: boolean, by: 'hand' | 'key' | 'click' | 'app', item: HTMLElement | null };
export type PadLook = { move?(part: Element, finger: PadFinger, detail: PadMove, still: boolean): void, frame?(part: Element, fingers: PadFinger[], still: boolean, now: number): unknown };
/** { phase, finger, x, y, at: { x, y }, lane, crossed, by, item } for each move, in the task of the input, before it is shown; preventDefault() keeps it from the screen, and a finger that is refused when it comes down is not heard again. phase: down, move, up. finger: 0 and on, the first free number. x, y: in the units and the steps of the ranges; at: 0 to 1, with no steps. In up: the values that it has now, so with another finger down those of that finger. crossed: another lane than at the last event of this finger. by: hand, key, click (a screen reader) or app (the lanes are new, and the finger that is held is in another one) */
export type TouchPadDetail = OneOf<
  | { phase: 'down' | 'move' | 'up', finger: number, x: number, y: number, at: { x: number, y: number }, lane: string | undefined, crossed: boolean, by: 'hand' | 'key' | 'click' | 'app', item: HTMLElement | null }
>;
declare module '../core.js' {
  interface Parts { 'touch-pad': { element: HTMLElement, detail: TouchPadDetail } }
}
/** place(part, x, y): a value of the app itself: drawn, and no event; while a hand is on the pad nothing happens. place(part): the app is done */
export declare const place: (part: Element, x?: number, y?: number) => void;
/** wear(part, look): a drawing of your own; with none the CSS of the base draws all of it: { move(part, finger, detail, still), frame(part, fingers, still, now) }, both optional; frame gives back true while something still moves; gives back off() */
export declare const wear: (part: Element, look: PadLook | null) => () => void;
/** fingersOf(part), lanesOf(part), isStill(part): for a look */
export declare const fingersOf: (part: Element) => PadFinger[];
/** fingersOf(part), lanesOf(part), isStill(part): for a look */
export declare const lanesOf: (part: Element) => HTMLElement[];
/** fingersOf(part), lanesOf(part), isStill(part): for a look */
export declare const isStill: (part: Element) => boolean;
export {};
