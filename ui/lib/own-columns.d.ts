// Made by ui/types.mjs from parts/own-columns.json. Do not edit.
import type { OneOf } from './core.js';
export type OwnColumn = { column: string, hidden: boolean, wide: number | null };
/** {column, wide}, {column, hidden}, {column, to} or {reset: true}, before it changes, and each with columns: all of them as they will be, [{column, hidden, wide}] in their order. That list is what to keep for the next visit. wide null: as wide as its words. While one drags nothing comes; it comes one time, at the end. preventDefault() leaves the columns as they are. The events of the table come up too: look at e.target */
export type OwnColumnsDetail = OneOf<
  | { column: string, wide: number | null, columns: OwnColumn[] }
  | { column: string, hidden: boolean, columns: OwnColumn[] }
  | { column: string, to: number, columns: OwnColumn[] }
  | { reset: true, columns: OwnColumn[] }
  | { row: string, value: string, on: boolean, act: HTMLButtonElement, item: HTMLElement }
  | { whole: boolean }
  | { column: number, order: 'ascending' | 'descending' }
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'own-columns': { element: HTMLElement, detail: OwnColumnsDetail } }
}
/** setColumns(el, columns): puts the columns as they were kept. A column that is not there any more is left out, a new one stands at the end. No event comes */
export declare const setColumns: (el: Element, columns: OwnColumn[]) => void;
/** columnsOf(el): how they stand now, the same list */
export declare const columnsOf: (el: Element) => OwnColumn[];
export {};
