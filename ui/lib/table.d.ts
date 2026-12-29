// Made by ui/types.mjs from parts/table.json. Do not edit.
import type { OneOf } from './core.js';
/** {column, order}, before the rows move. preventDefault() leaves the order to the app: for rows that are not all in the page */
export type TableDetail = OneOf<
  | { column: number, order: 'ascending' | 'descending' }
>;
declare module './core.js' {
  interface Parts { 'table': { element: HTMLElement, detail: TableDetail } }
}
export {};
