// Made by ui/types.mjs from parts/dialog.json. Do not edit.
import type { OneOf } from './core.js';
/** {open: true, item: the opener} before it opens, {open: false} before it closes, by a button, Escape or a click beside it. preventDefault() stops it. Chrome closes at a second Escape with no other press between */
export type DialogDetail = OneOf<
  | { open: true, item: HTMLElement }
  | { open: false }
>;
declare module './core.js' {
  interface Parts { 'dialog': { element: HTMLDialogElement, detail: DialogDetail } }
}
export declare const show: (el: HTMLDialogElement, opener?: Element | null) => void;
export {};
