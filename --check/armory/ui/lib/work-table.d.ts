// Made by ui/types.mjs from parts/work-table.json. Do not edit.
import type { OneOf } from './core.js';
/** {row, value, on, act, item}: act is the button. It comes on the part, after the menu is closed: what a person chose for which row. {whole} before the long words change; preventDefault() leaves them. The events of the table and of the menu come up too: look at e.target */
export type WorkTableDetail = OneOf<
  | { row: string, value: string, on: boolean, act: HTMLButtonElement, item: HTMLElement }
  | { whole: boolean }
  | { column: number, order: 'ascending' | 'descending' }
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'work-table': { element: HTMLElement, detail: WorkTableDetail } }
}
export {};
