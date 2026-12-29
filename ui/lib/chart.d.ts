// Made by ui/types.mjs from parts/chart.json. Do not edit.
import type { OneOf } from './core.js';
/** { at, item, by } on the part, before the hand goes to another row by a press or by key: the number of the row from 1 in the order of the picture, its tr, and what moved it: key, mouse or finger. preventDefault() keeps it. A mouse that only goes over the plot sends nothing */
export type ChartDetail = OneOf<
  | { at: number, item: HTMLTableRowElement, by: 'key' | 'mouse' | 'finger' }
>;
declare module './core.js' {
  interface Parts { 'chart': { element: HTMLElement, detail: ChartDetail } }
}
/** show(el, row): brings the hand to a row, as a tr or by its name, and sends nothing: for two charts that go together */
export declare const show: (el: Element, row: HTMLTableRowElement | string) => void;
export {};
