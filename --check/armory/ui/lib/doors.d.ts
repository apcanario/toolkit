// Made by ui/types.mjs from parts/doors.json. Do not edit.
import type { OneOf } from './core.js';
/** { value, item } on the part, before another door opens: its value and its element. preventDefault() keeps the one that is open. An app that draws the part again in its listener gives it an id: the focus goes on */
export type DoorsDetail = OneOf<
  | { value: string, item: HTMLElement }
>;
declare module './core.js' {
  interface Parts { 'doors': { element: HTMLElement, detail: DoorsDetail } }
}
/** show(el, door): opens this door in code, and sends nothing */
export declare const show: (el: Element, door: Element) => void;
export {};
