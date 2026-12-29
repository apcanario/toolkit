// Made by ui/types.mjs from parts/popover.json. Do not edit.
import type { OneOf, Place } from './core.js';
/** {open}, before it opens and before it closes. preventDefault() stops the opening; a close cannot be stopped */
export type PopoverDetail = OneOf<
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'popover': { element: HTMLElement, detail: PopoverDetail } }
}
/** show(el, at): open it in code, at a button or at anything with getBoundingClientRect(), as a point */
export declare const show: (el: HTMLElement, at?: Place) => boolean;
/** hide(el): close it; the focus goes back */
export declare const hide: (el: HTMLElement) => void;
export {};
