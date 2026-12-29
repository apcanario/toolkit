// Made by ui/types.mjs from parts/pager.json. Do not edit.
import type { OneOf } from './core.js';
/** {at}, before the change. preventDefault() leaves the state to the app */
export type PagerDetail = OneOf<
  | { at: number }
>;
declare module './core.js' {
  interface Parts { 'pager': { element: HTMLElement, detail: PagerDetail } }
}
export {};
