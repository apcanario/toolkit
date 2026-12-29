// Made by ui/types.mjs from parts/many-tabs.json. Do not edit.
import type { OneOf } from './core.js';
/** of the part tabs ({value, on, item}), also when a person chose the item in the menu. Listen at the tabs: the menu sends its own first, and it says nothing more */
export type ManyTabsDetail = OneOf<
  | { value: string, on: true, item: HTMLElement }
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'many-tabs': { element: HTMLElement, detail: ManyTabsDetail } }
}
export {};
