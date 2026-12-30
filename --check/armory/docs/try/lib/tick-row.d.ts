// Made by ui/types.mjs from parts/tick-row.json. Do not edit.
import type { OneOf } from './core.js';
/** { on, phase, until } before each change; preventDefault() keeps it as it is. phase: turn (a person did it), back (the write was refused, and the row goes back to what is written). The listener of a turn sets e.detail.until to the promise of its write: refused is one that fails, or that gives false */
export type TickRowDetail = OneOf<
  | { on: boolean, phase: 'turn' | 'back' }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'tick-row': { element: HTMLButtonElement, detail: TickRowDetail } }
}
export {};
