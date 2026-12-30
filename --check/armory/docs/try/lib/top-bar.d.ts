// Made by ui/types.mjs from parts/top-bar.json. Do not edit.
import type { OneOf } from './core.js';
/** {open}, at the fold, before its box opens and before it closes. preventDefault() stops the opening */
export type TopBarDetail = OneOf<
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'top-bar': { element: HTMLElement, detail: TopBarDetail } }
}
export {};
