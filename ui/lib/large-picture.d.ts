// Made by ui/types.mjs from parts/large-picture.json. Do not edit.
import type { OneOf } from './core.js';
/** {open: true, value: the address of the file, item: the link}, before the window opens and before it goes to another picture; preventDefault() stops it. {open: false} when it is closed. A size and a turn send nothing */
export type LargePictureDetail = OneOf<
  | { open: true, value: string, item: HTMLAnchorElement }
  | { open: false }
>;
declare module './core.js' {
  interface Parts { 'large-picture': { element: HTMLElement, detail: LargePictureDetail } }
}
/** show(el, link): opens it with this picture, or goes to it. No event comes */
export declare const show: (el: Element, link: HTMLAnchorElement) => void;
export {};
