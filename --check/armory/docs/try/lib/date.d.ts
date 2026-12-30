// Made by ui/types.mjs from parts/date.json. Do not edit.
import type { OneOf } from './core.js';
/** from the month in it: {value}, the day as "2026-12-28", before it is written, and preventDefault() leaves the field as it is; {month}, as in `month`. From the box: {open}, and preventDefault() keeps it closed. {valid} comes from the field */
export type DateDetail = OneOf<
  | { open: boolean }
  | { value: string }
  | { month: string }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'date': { element: HTMLElement, detail: DateDetail } }
}
export {};
