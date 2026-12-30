// Made by ui/types.mjs from parts/open-rows.json. Do not edit.
import type { OneOf } from './core.js';
/** {row, open, turn, more}, before one opens or closes: row is the value of the arrow, turn the arrow and more the row below it. Bring here what is below it, and write data-is on more; when you draw the rows again here, on the new row. {all: true, open, rows}: the same for many at once, with the values of those that change. {row, again: true, turn, more}: a person wants it loaded once more. preventDefault() leaves the rows as they are. The events of the table and of the menu come up too: look at e.target */
export type OpenRowsDetail = OneOf<
  | { row: string, open: boolean, turn: HTMLButtonElement, more: HTMLTableRowElement | null }
  | { all: true, open: boolean, rows: string[] }
  | { row: string, again: true, turn: HTMLButtonElement, more: HTMLTableRowElement }
  | { row: string, value: string, on: boolean, act: HTMLButtonElement, item: HTMLElement }
  | { whole: boolean }
  | { column: number, order: 'ascending' | 'descending' }
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'open-rows': { element: HTMLElement, detail: OpenRowsDetail } }
}
/** openRow(el, row, on): opens one row in code, or closes it with false: row is the value of its arrow. No event comes. An app that writes aria-expanded itself calls sync(el) after it */
export declare const openRow: (el: Element, row: string, on?: boolean) => void;
export {};
