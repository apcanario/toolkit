// Made by ui/types.mjs from parts/handles.json. Do not edit.
import type { OneOf } from './core.js';
export type HandlesPlace = { x: number, y: number, wide: number, high: number, turn: number };
/** {box, x, y, wide, high, turn, from}, at the part, when a hand has gone up, after a key and after a number. from has the five numbers of before. preventDefault() puts it back there. Not on the way, and not after put(). The stage and the number fields in it send their own: ask for detail.box */
export type HandlesDetail = OneOf<
  | { box: HTMLElement, x: number, y: number, wide: number, high: number, turn: number, from: HandlesPlace }
  | { zoom: number, x: number, y: number, scale: number }
  | { value: string }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'handles': { element: HTMLElement, detail: HandlesDetail } }
}
/** boxOf(box): the five numbers of a box: {x, y, wide, high, turn} */
export declare const boxOf: (box: HTMLElement) => HandlesPlace;
/** put(box, {x, y, wide, high, turn}): the app puts it there, with one number or with more. It is made to fit the work, and nothing is sent. While nobody sees the box the numbers wait, and fit when it is seen */
export declare const put: (box: HTMLElement, to?: Partial<HandlesPlace>) => void;
export {};
