// Made by ui/types.mjs from parts/huge-table.json. Do not edit.
import type { OneOf } from './core.js';
/** {rows, fresh}: the places of the rows that must be in the page now, in their order: those that one sees, some before and after, and the one with the focus. The app draws these and no others. fresh: the list is another one, so the rows that are there are of the old one. Listen before mount(), or call showRows(el) after it. Of the table comes {column, order}, when a head was pressed: sort your list in this listener; the library marks the head and asks for the first rows. preventDefault() on it: you do both yourself. Of `pick-rows` comes {span: [value, value], values}, when a person ticks with Shift: put the values from the one to the other into e.detail.values, with both */
export type HugeTableDetail = OneOf<
  | { rows: number[], fresh: boolean }
  | { span: [string, string], values: string[] }
  | { row: string, value: string, on: boolean, act: HTMLButtonElement, item: HTMLElement }
  | { whole: boolean }
  | { column: number, order: 'ascending' | 'descending' }
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
  | { all: boolean, values: string[], except: string[], count: number, on: boolean, row: string | null }
  | { act: string, tool: HTMLElement, all: boolean, values: string[], except: string[], count: number }
  | { act: string | null, tool: HTMLElement }
  | { clear: true }
  | { every: true }
>;
declare module './core.js' {
  interface Parts { 'huge-table': { element: HTMLElement, detail: HugeTableDetail } }
}
/** showRows(el, total, {top}): the list is another one: a filter, a new row, one that went. It asks for the rows again. When a ticked row went from the list, take its value out with pick() of `pick-rows`. top: from the first one on */
export declare const showRows: (el: Element, total?: number, how?: { top?: boolean }) => void;
/** goToRow(el, at): the row with this place stands in the middle. The focus stays where it is */
export declare const goToRow: (el: Element, at: number) => void;
/** putRows(el, detail, make): for an app with no framework: puts the rows of the event in. make(at) gives a tr. A row that is there already stays, and so does its focus */
export declare const putRows: (el: Element, detail: { rows: number[], fresh?: boolean }, make: (at: number) => HTMLTableRowElement) => void;
export {};
