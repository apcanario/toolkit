// Made by ui/types.mjs from parts/split-button.json. Do not edit.
import type { OneOf } from './core.js';
/** of the part menu: {value, on, item} for the way that a person chose, and {open}; the split button has none of its own */
export type SplitButtonDetail = OneOf<
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'split-button': { element: HTMLElement, detail: SplitButtonDetail } }
}
export {};
