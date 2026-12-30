// Made by ui/types.mjs from parts/field-extras.json. Do not edit.
import type { OneOf } from './core.js';
/** {shown}, before the password is seen or hidden. preventDefault() leaves it as it is. Not when it is hidden because its form is sent. {valid} comes from the field */
export type FieldExtrasDetail = OneOf<
  | { shown: boolean }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'field-extras': { element: HTMLElement, detail: FieldExtrasDetail } }
}
export {};
