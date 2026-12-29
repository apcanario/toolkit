// Made by ui/types.mjs from parts/reader.json. Do not edit.
import type { OneOf } from './core.js';
/** {at, count, by} for a move, by "link" or "scroll"; {whole, at} for all steps. Before the change. The button and the contents in it send their own, so look at e.target */
export type ReaderDetail = OneOf<
  | { at: number, count: number, by: 'link' | 'scroll' }
  | { whole: boolean, at: number }
  | { on: boolean }
  | { at: number, link: HTMLAnchorElement, by: 'scroll' }
>;
declare module './core.js' {
  interface Parts { 'reader': { element: HTMLElement, detail: ReaderDetail } }
}
/** reveal(element): shows the step that an element is in, opens each details round it and scrolls to it: for an address with a place in it. It works outside a reader too */
export declare const reveal: (element: Element) => void;
export {};
