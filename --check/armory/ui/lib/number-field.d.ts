// Made by ui/types.mjs from parts/number-field.json. Do not edit.
import type { OneOf } from './core.js';
/** {value}, the text that comes, before a press or a key changes it. preventDefault() leaves the number as it is. {valid} comes from the field */
export type NumberFieldDetail = OneOf<
  | { value: string }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'number-field': { element: HTMLElement, detail: NumberFieldDetail } }
}
export {};
