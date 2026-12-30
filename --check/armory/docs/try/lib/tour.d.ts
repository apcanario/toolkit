// Made by ui/types.mjs from parts/tour.json. Do not edit.
import type { OneOf } from './core.js';
/** {open: true, item} before it begins. {step, at, all} before each other step: its name, its number, and how many there are. {open: false, done: true} after the last one, and {open: false} when a person ends it before: keep that they saw it. preventDefault() leaves it as it is */
export type TourDetail = OneOf<
  | { open: true, item: HTMLElement }
  | { step: string, at: number, all: number }
  | { open: false, done?: boolean }
>;
declare module './core.js' {
  interface Parts { 'tour': { element: HTMLDialogElement, detail: TourDetail } }
}
/** show(el): begin it in code, for a person who is here for the first time. False: there is no step to show */
export declare const show: (el: HTMLDialogElement, opener?: Element | null) => boolean;
/** hide(el, done): end it in code */
export declare const hide: (el: HTMLDialogElement, done?: boolean) => void;
export {};
