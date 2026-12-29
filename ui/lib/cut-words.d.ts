// Made by ui/types.mjs from parts/cut-words.json. Do not edit.
import type { OneOf } from './core.js';
/** {open}, before all of it is shown or cut again. preventDefault() stops it */
export type CutWordsDetail = OneOf<
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'cut-words': { element: HTMLElement, detail: CutWordsDetail } }
}
export {};
