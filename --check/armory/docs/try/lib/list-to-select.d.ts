// Made by ui/types.mjs from parts/list-to-select.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, on: true, item}, at the part, before it changes; not when it was chosen already. preventDefault() keeps the one of before */
export type ListToSelectDetail = OneOf<
  | { value: string, on: true, item: HTMLElement }
>;
declare module './core.js' {
  interface Parts { 'list-to-select': { element: HTMLElement, detail: ListToSelectDetail } }
}
export {};
