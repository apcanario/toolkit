// Made by ui/types.mjs from parts/date-range.json. Do not edit.
import type { OneOf } from './core.js';
/** {from, to}, two days as "2026-12-28", before the calendar writes them. preventDefault() leaves the fields as they are. From the box: {open}, and preventDefault() keeps it closed. {valid} comes from the fields */
export type DateRangeDetail = OneOf<
  | { from: string, to: string }
  | { open: boolean }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'date-range': { element: HTMLElement, detail: DateRangeDetail } }
}
export {};
