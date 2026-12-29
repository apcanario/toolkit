// Made by ui/types.mjs from parts/table-bar.json. Do not edit.
import type { OneOf } from './core.js';
/** {clear: true, values, item} on the part, before all filters go; preventDefault() leaves them. One filter that goes is told by its tag ({value, on: false, item}), an emptied search by `search` ({value: ""}): look at e.target */
export type TableBarDetail = OneOf<
  | { clear: true, values: string[], item: HTMLElement }
  | { value: string, on: false, item: HTMLElement }
  | { value: '' }
>;
declare module './core.js' {
  interface Parts { 'table-bar': { element: HTMLElement, detail: TableBarDetail } }
}
export {};
