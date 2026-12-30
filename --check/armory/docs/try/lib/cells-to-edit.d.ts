// Made by ui/types.mjs from parts/cells-to-edit.json. Do not edit.
import type { OneOf } from './core.js';
/** {open, row, column, cell}, before a cell opens, and before it closes with the old value; preventDefault() leaves it. {row, column, value, was, words, cell}, before a new value is taken: was is the last one that was saved. preventDefault() keeps the cell open with what was typed; write why with setCustomValidity() on its field. Set e.detail.words when the cell shows other words than the value, and e.detail.until to the promise of the write: the person types on meanwhile, and when it fails, or gives false, the cell says so. The events of the table come up too: look at e.target */
export type CellsToEditDetail = OneOf<
  | { open: boolean, row: string, column: string, cell: HTMLTableCellElement }
  | { row: string, column: string, value: string, was: string, words: string, cell: HTMLTableCellElement }
  | { row: string, value: string, on: boolean, act: HTMLButtonElement, item: HTMLElement }
  | { whole: boolean }
  | { column: number, order: 'ascending' | 'descending' }
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
> & { until?: PromiseLike<unknown>, words?: string };
declare module './core.js' {
  interface Parts { 'cells-to-edit': { element: HTMLElement, detail: CellsToEditDetail } }
}
/** isUnsaved(el): is something typed and not saved, on its way, or refused by the server? Ask it before a person leaves the page */
export declare const isUnsaved: (el: Element) => boolean;
export {};
