// Made by ui/types.mjs from parts/month.json. Do not edit.
import type { OneOf } from './core.js';
/** {value}, the day as "2026-12-28", before it is written. preventDefault() leaves the value as it is. {month}, as "2027-01", before another month comes into view: the app can write data-off for it. preventDefault() keeps the month that is there */
export type MonthDetail = OneOf<
  | { value: string }
  | { month: string }
>;
declare module './core.js' {
  interface Parts { 'month': { element: HTMLElement, detail: MonthDetail } }
}
export {};
