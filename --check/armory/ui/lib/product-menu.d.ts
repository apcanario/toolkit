// Made by ui/types.mjs from parts/product-menu.json. Do not edit.
import type { OneOf } from './core.js';
/** {open}, at the box, before it opens and before it closes. preventDefault() stops the opening. {all: true}, at the part, before the rest shows; preventDefault() leaves it away */
export type ProductMenuDetail = OneOf<
  | { open: boolean }
  | { all: true }
>;
declare module './core.js' {
  interface Parts { 'product-menu': { element: HTMLElement, detail: ProductMenuDetail } }
}
export {};
