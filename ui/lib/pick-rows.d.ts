// Made by ui/types.mjs from parts/pick-rows.json. Do not edit.
import type { OneOf } from './core.js';
export type RowPicks = { all: boolean, values: string[], except: string[], count: number };
/** on the part, before the state changes: {all, values, except, count, on, row}: what is ticked then. row: the value of the row that was pressed, or null for many at once. preventDefault() leaves all as it is. And {act, tool, all, values, except, count}: what a person wants to do with them. Round a `huge-table` also {span}, as its contract says. The events of the table, the menu and the line come up too: look at e.target */
export type PickRowsDetail = OneOf<
  | { all: boolean, values: string[], except: string[], count: number, on: boolean, row: string | null }
  | { span: [string, string], values: string[] }
  | { act: string, tool: HTMLElement, all: boolean, values: string[], except: string[], count: number }
  | { row: string, value: string, on: boolean, act: HTMLButtonElement, item: HTMLElement }
  | { whole: boolean }
  | { column: number, order: 'ascending' | 'descending' }
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
  | { act: string | null, tool: HTMLElement }
  | { clear: true }
  | { every: true }
>;
declare module './core.js' {
  interface Parts { 'pick-rows': { element: HTMLElement, detail: PickRowsDetail } }
}
/** picksOf(el): {all, values, except, count}. all: the whole list but `except`, so also what is not in the page */
export declare const picksOf: (el: Element) => RowPicks;
/** pick(el, values, {all}): ticks these and no others, with no event. pick(el) takes all away: call it when the work is done, for a value whose row is gone stays in the list */
export declare const pick: (el: Element, values?: Iterable<string>, how?: { all?: boolean }) => void;
export {};
