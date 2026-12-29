// Made by ui/types.mjs from parts/floating-button.json. Do not edit.
import type { OneOf } from './core.js';
/** of the menu: {open} before it opens or closes, and {value, on, item} when one was chosen (parts/menu.json). With no menu there is none: listen to the click of the button */
export type FloatingButtonDetail = OneOf<
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'floating-button': { element: HTMLElement, detail: FloatingButtonDetail } }
}
export {};
