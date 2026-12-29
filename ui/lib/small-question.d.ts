// Made by ui/types.mjs from parts/small-question.json. Do not edit.
import type { OneOf, Place } from './core.js';
/** {yes: true, value, at}: a person means it. value: that of the button; at: the button. Do it in the listener. When it takes time, set e.detail.until to the promise of it: the box stays and says so, closes when it is done, and says failed when the promise is false or fails. preventDefault() leaves the box open. And {open, value, at}, before it opens and before it closes: preventDefault() stops the opening; a close cannot be stopped */
export type SmallQuestionDetail = OneOf<
  | { yes: true, value: string | null, at: HTMLElement | null }
  | { open: boolean, value: string | null, at: HTMLElement | null }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'small-question': { element: HTMLElement, detail: SmallQuestionDetail } }
}
/** show(el, at): open it in code at the button of the thing, as after a menu */
export declare const show: (el: HTMLElement, at?: Place) => boolean;
/** hide(el): close it; the focus goes back */
export declare const hide: (el: HTMLElement) => void;
export {};
