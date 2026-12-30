// Made by ui/types.mjs from parts/page-strip.json. Do not edit.
import type { OneOf } from './core.js';
export type PageTurns = { [value: string]: 90 | 180 | 270 };
/** {what, values, order, turned, until}. what: "tick" with on; "move" with at, how many stand before them; "turn" with by, 90 or -90; "delete"; "undo" with of, what was taken back. order: the values as they stand then; turned: value -> 90, 180 or 270. It comes before the change: preventDefault() stops it. The listener sets e.detail.until to the promise of its write: when that fails, or gives false, this step is taken back and that is said; the steps after it stay */
export type PageStripDetail = OneOf<
  | { what: 'tick', on: boolean, values: string[] }
  | { what: 'move', at: number, values: string[], order: string[], turned: PageTurns }
  | { what: 'turn', by: 90 | -90, values: string[], order: string[], turned: PageTurns }
  | { what: 'delete', values: string[], order: string[], turned: PageTurns }
  | { what: 'undo', of?: string, values?: string[], order?: string[], turned?: PageTurns }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'page-strip': { element: HTMLElement, detail: PageStripDetail } }
}
/** pagesNow(el): {order, turned}: the pages as they stand, to write the document from */
export declare const pagesNow: (el: Element) => { order: string[], turned: PageTurns };
/** ticked(el): the values that are ticked, in the order of the pages */
export declare const ticked: (el: Element) => string[];
/** tick(el, values): ticks these and no others, with no event */
export declare const tick: (el: Element, values?: string[]) => void;
export {};
