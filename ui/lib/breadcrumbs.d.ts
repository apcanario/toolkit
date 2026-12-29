// Made by ui/types.mjs from parts/breadcrumbs.json. Do not edit.
import type { OneOf } from './core.js';
/** {open}, at the fold, before its box opens and before it closes. preventDefault() stops the opening */
export type BreadcrumbsDetail = OneOf<
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'breadcrumbs': { element: HTMLElement, detail: BreadcrumbsDetail } }
}
export {};
