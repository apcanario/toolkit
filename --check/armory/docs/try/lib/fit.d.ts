// Made by ui/types.mjs from parts/fit.json. Do not edit.
import type {} from './core.js';
declare module './core.js' {
  interface Parts { 'fit': { element: HTMLElement } }
}
/** fitAll(root, selector): each one in `root` again, also `root` itself. The app calls it when it wrote other words, when the width changes, when a hidden view is shown, and when document.fonts is ready. selector: another mark than [data-fit] */
export declare const fitAll: (root?: ParentNode, selector?: string) => void;
/** fit(el, floor): one element */
export declare const fit: (el: HTMLElement, floor?: number) => void;
export {};
