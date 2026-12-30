// Made by ui/types.mjs from parts/form-steps.json. Do not edit.
import type { OneOf } from './core.js';
/** at the part: {from, to, by}, the values of the two steps, before the step changes. by: next, back, step. preventDefault() stays where one is: call open() when your server has said yes. At the fold: {open} */
export type FormStepsDetail = OneOf<
  | { from: string, to: string, by: 'next' | 'back' | 'step' }
  | { open: boolean }
  | { valid: boolean, wrong: HTMLElement[] }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'form-steps': { element: HTMLElement, detail: FormStepsDetail } }
}
/** open(part, value, {focus}): go to a step in code. It asks nothing and sends no event. focus: false leaves the focus where it is. False: there is no such step */
export declare const open: (part: Element, value: string, how?: { focus?: boolean }) => boolean;
export {};
