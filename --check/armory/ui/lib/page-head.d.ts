// Made by ui/types.mjs from parts/page-head.json. Do not edit.
import type { OneOf } from './core.js';
/** {open}, at the fold, before its box opens and before it closes. preventDefault() stops the opening */
export type PageHeadDetail = OneOf<
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'page-head': { element: HTMLElement, detail: PageHeadDetail } }
}
export {};
