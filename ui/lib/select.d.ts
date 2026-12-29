// Made by ui/types.mjs from parts/select.json. Do not edit.
import type { OneOf } from './core.js';
/** {valid}, before the error shows or goes. preventDefault() leaves it to the app */
export type SelectDetail = OneOf<
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'select': { element: HTMLElement, detail: SelectDetail } }
}
export {};
