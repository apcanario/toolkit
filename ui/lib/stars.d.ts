// Made by ui/types.mjs from parts/stars.json. Do not edit.
import type { OneOf } from './core.js';
/** {value: ""}, before the stars are taken back. preventDefault() keeps them */
export type StarsDetail = OneOf<
  | { value: '' }
>;
declare module './core.js' {
  interface Parts { 'stars': { element: HTMLElement, detail: StarsDetail } }
}
export {};
