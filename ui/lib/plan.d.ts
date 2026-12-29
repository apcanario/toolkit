// Made by ui/types.mjs from parts/plan.json. Do not edit.
import type { OneOf } from './core.js';
/** { value, from, to, was, item, by } on the part, one time, when a bar is put down on other days: its data-value, the new first and last day, was: { from, to }, its li, and what moved it: key, button, mouse or finger. It comes before the list is written; preventDefault() takes the bar back. e.detail.until = a promise of your write: when it is false or fails, the bar goes back and it is said */
export type PlanDetail = OneOf<
  | { value: string, from: string, to: string, was: { from: string, to: string }, item: HTMLLIElement, by: 'key' | 'button' | 'mouse' | 'finger' }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'plan': { element: HTMLElement, detail: PlanDetail } }
}
/** show(el, item): goes to a piece of work, as an li or by its data-value, and draws the list as it is now. It sends nothing */
export declare const show: (el: Element, item: Element | string) => void;
export {};
