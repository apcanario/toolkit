// Made by ui/types.mjs from parts/move-by-hand.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, from, to, order: the values as they stand now, item: the row, until}, one time, when a row is put down at another place. preventDefault() puts it back. The listener sets e.detail.until to the promise of its write: when that fails, or gives false, the row goes back and that is said */
export type MoveByHandDetail = OneOf<
  | { value: string, from: number, to: number, order: string[], item: HTMLElement }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'move-by-hand': { element: HTMLElement, detail: MoveByHandDetail } }
}
export {};
