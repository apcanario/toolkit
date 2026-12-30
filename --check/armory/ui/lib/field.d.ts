// Made by ui/types.mjs from parts/field.json. Do not edit.
import type { OneOf } from './core.js';
/** {valid}, before the error shows or goes. preventDefault() leaves it to the app */
export type FieldDetail = OneOf<
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'field': { element: HTMLElement, detail: FieldDetail } }
}
export {};
