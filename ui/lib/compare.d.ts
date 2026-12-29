// Made by ui/types.mjs from parts/compare.json. Do not edit.
import type { OneOf } from './core.js';
/** {on}, at a name with data-part="button": the component button says that it was pressed. It stops nothing: to hold the line, disable the range */
export type CompareDetail = OneOf<
  | { on: boolean }
>;
declare module './core.js' {
  interface Parts { 'compare': { element: HTMLElement, detail: CompareDetail } }
}
/** place(el, value): puts the line there in code, and sends nothing */
export declare const place: (el: Element, value: number) => void;
export {};
