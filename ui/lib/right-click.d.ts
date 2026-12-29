// Made by ui/types.mjs from parts/right-click.json. Do not edit.
import type { OneOf } from './core.js';
/** {thing, open, act} before the menu of a thing opens: act is its button. Now the app can turn items off for this thing; preventDefault() opens nothing. {thing, value, on, item, act} after a person chose: the menu is closed. Both come on the part, for a press on the button too. The events of the menu come up as well: look at e.target. In a work table that part says it, with {row} */
export type RightClickDetail = OneOf<
  | { thing: string, open: boolean, act: HTMLElement }
  | { thing: string, value: string, on: boolean, item: HTMLElement, act: HTMLElement }
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
  | { row: string, value: string, on: boolean, act: HTMLButtonElement, item: HTMLElement }
  | { whole: boolean }
  | { column: number, order: 'ascending' | 'descending' }
>;
declare module './core.js' {
  interface Parts { 'right-click': { element: HTMLElement, detail: RightClickDetail } }
}
export {};
