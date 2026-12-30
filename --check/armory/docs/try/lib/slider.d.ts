// Made by ui/types.mjs from parts/slider.json. Do not edit.
import type { OneOf } from './core.js';
/** only with data-ticks: { tick, from, value } after the value came into another step, in the task of the native input event and after the listeners on the range itself. tick and from: 0 to data-ticks; value: of the range. No tick for a value that the app writes. preventDefault() changes nothing: the value is native */
export type SliderDetail = OneOf<
  | { tick: number, from: number, value: string }
>;
declare module './core.js' {
  interface Parts { 'slider': { element: HTMLElement, detail: SliderDetail } }
}
export {};
