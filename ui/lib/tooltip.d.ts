// Made by ui/types.mjs from parts/tooltip.json. Do not edit.
import type { OneOf } from './core.js';
/** {open}, before the words come and before they go. preventDefault() stops the first one */
export type TooltipDetail = OneOf<
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'tooltip': { element: HTMLElement, detail: TooltipDetail } }
}
/** show(el, at): show the words at a control, in code */
export declare const show: (el: HTMLElement, at: HTMLElement) => void;
/** close(): take away the words that are there */
export declare const close: () => void;
export {};
