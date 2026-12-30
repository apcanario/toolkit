// Made by ui/types.mjs from parts/pagination.json. Do not edit.
import type { OneOf } from './core.js';
/** {at}, or {at, size} when a person changed the rows, before the change. preventDefault() leaves the state to the app */
export type PaginationDetail = OneOf<
  | { at: number, size?: number }
>;
declare module './core.js' {
  interface Parts { 'pagination': { element: HTMLElement, detail: PaginationDetail } }
}
export {};
