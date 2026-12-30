// Made by ui/types.mjs from parts/picture-row.json. Do not edit.
import type { OneOf } from './core.js';
/** { at, item, by } on the part, before the row moves: the number and the element of the first item that will be in view, and what moved it: button, key, focus or app. preventDefault() keeps the row where it is. A finger or a wheel sends nothing */
export type PictureRowDetail = OneOf<
  | { at: number, item: HTMLElement, by: 'button' | 'key' | 'focus' | 'app' }
>;
declare module './core.js' {
  interface Parts { 'picture-row': { element: HTMLElement, detail: PictureRowDetail } }
}
/** show(el, item): brings an item into view, if it is not */
export declare const show: (el: Element, item: Element) => void;
export {};
