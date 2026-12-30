// Made by ui/types.mjs from parts/search.json. Do not edit.
import type { OneOf } from './core.js';
/** {value: ''}, before it is emptied. preventDefault() leaves the words */
export type SearchDetail = OneOf<
  | { value: '' }
>;
declare module './core.js' {
  interface Parts { 'search': { element: HTMLElement, detail: SearchDetail } }
}
export {};
