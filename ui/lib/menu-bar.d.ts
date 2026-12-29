// Made by ui/types.mjs from parts/menu-bar.json. Do not edit.
import type { OneOf } from './core.js';
/** that of `menu`, and it comes through the bar: {value, on, item} for an item that a person chose, at any level, and {open} before a menu opens or closes. One listener on the bar hears all */
export type MenuBarDetail = OneOf<
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'menu-bar': { element: HTMLElement, detail: MenuBarDetail } }
}
export {};
