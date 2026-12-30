// Made by ui/types.mjs from parts/menu.json. Do not edit.
import type { OneOf, Place } from './core.js';
/** {value, on, item} for an item that a person chose: the menu is closed and the button has the focus. on: what the tick becomes; with no tick true. preventDefault() leaves the tick to the app. And {open}, before a menu opens and before it closes; preventDefault() stops the opening. Do not take the menu out of the page in answer to {open: false}: the value comes after it */
export type MenuDetail = OneOf<
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'menu': { element: HTMLElement, detail: MenuDetail } }
}
/** openMenu(el, at, end): open it in code, at a button or at anything with getBoundingClientRect(), as a point; the focus goes to the first item, or to the last */
export declare const openMenu: (el: HTMLElement, at?: Place, end?: boolean) => void;
export {};
