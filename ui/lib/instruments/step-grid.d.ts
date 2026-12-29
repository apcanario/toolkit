// Made by ui/types.mjs from instruments/step-grid.json. Do not edit.
import type { OneOf } from '../core.js';
/** { on, row, step, value, by, item } before each change, one for each step, in the task of the input; preventDefault() keeps the state. row and step count from 0. value: data-value of the row, or its name. by: hand (the touch), draw (the rest of the stroke), key, click (a screen reader) */
export type StepGridDetail = OneOf<
  | { on: boolean, row: number, step: number, value: string, by: 'hand' | 'draw' | 'key' | 'click', item: HTMLElement }
>;
declare module '../core.js' {
  interface Parts { 'step-grid': { element: HTMLElement, detail: StepGridDetail } }
}
/** now(part, step): the step that plays now, from 0; null: none. A screen reader is not told of it: it would never stop. For a mark that stays, such as today, write aria-current="date" too */
export declare const now: (part: Element, step: number | null) => void;
export {};
