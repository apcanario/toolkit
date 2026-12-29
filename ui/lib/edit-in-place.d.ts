// Made by ui/types.mjs from parts/edit-in-place.json. Do not edit.
import type { OneOf } from './core.js';
/** {open}, before it opens, and before it closes with the old value. {value, was}, before a new value is taken; preventDefault() keeps it open with what was typed. The listener can set e.detail.until to the promise of its write: until then it is open and read only, and when that fails, or gives false, it stays open. {valid} comes from the field */
export type EditInPlaceDetail = OneOf<
  | { open: boolean }
  | { value: string, was: string }
  | { valid: boolean }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'edit-in-place': { element: HTMLElement, detail: EditInPlaceDetail } }
}
export {};
