// Made by ui/types.mjs from parts/side-nav.json. Do not edit.
import type { OneOf } from './core.js';
/** {rail}, at the part, before it becomes a rail or is in full again: keep it here. {open}, at the body of a group, or at the part over the page, before it opens or closes. preventDefault() stops it, but for the closing of a box. The tooltips of the rail send one too, at their words */
export type SideNavDetail = OneOf<
  | { rail: boolean }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'side-nav': { element: HTMLElement, detail: SideNavDetail } }
}
export {};
