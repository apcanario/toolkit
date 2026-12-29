// Made by ui/types.mjs from parts/time-field.json. Do not edit.
import type { OneOf } from './core.js';
/** {value}, the time as "14:30", before the box writes it. preventDefault() leaves the field as it is. From the box: {open}, and preventDefault() keeps it closed. {valid} comes from the field */
export type TimeFieldDetail = OneOf<
  | { value: string }
  | { open: boolean }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'time-field': { element: HTMLElement, detail: TimeFieldDetail } }
}
export {};
