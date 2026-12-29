// Made by ui/types.mjs from parts/side-panel.json. Do not edit.
import type { OneOf } from './core.js';
/** {open: true, item: the opener} before it opens, and when another opener takes it over: write there what is in it. {open: false} before it closes. preventDefault() stops it */
export type SidePanelDetail = OneOf<
  | { open: true, item: HTMLElement }
  | { open: false }
>;
declare module './core.js' {
  interface Parts { 'side-panel': { element: HTMLDialogElement, detail: SidePanelDetail } }
}
export declare const show: (el: HTMLDialogElement, opener?: Element | null) => void;
export declare const hide: (el: HTMLDialogElement, value?: string) => void;
export {};
