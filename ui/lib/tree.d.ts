// Made by ui/types.mjs from parts/tree.json. Do not edit.
import type { OneOf } from './core.js';
/** at the part, before it changes. {value, open, item}: a branch opens or closes. {value, on: true, item}: one is chosen; not when it was chosen already. preventDefault() keeps it as it is. To bring what is in a branch when it opens: set aria-busy="true" on item, write the nodes into its group, which comes after item, and take aria-busy away */
export type TreeDetail = OneOf<
  | { value: string, open: boolean, item: HTMLElement }
  | { value: string, on: true, item: HTMLElement }
>;
declare module './core.js' {
  interface Parts { 'tree': { element: HTMLElement, detail: TreeDetail } }
}
export {};
