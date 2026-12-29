// Made by ui/types.mjs from parts/toast.json. Do not edit.
import type { OneOf } from './core.js';
/** {open: true, text}, then {open: false, why: 'time' | 'close' | 'action'}, before the change. preventDefault() leaves the state to the app */
export type ToastDetail = OneOf<
  | { open: true, text: string }
  | { open: false, why: 'time' | 'close' | 'action' }
>;
declare module './core.js' {
  interface Parts { 'toast': { element: HTMLElement, detail: ToastDetail } }
}
export declare const toast: (el: Element, text: string, opener?: HTMLElement | null) => void;
export {};
