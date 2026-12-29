// Made by ui/types.mjs from parts/help-button.json. Do not edit.
import type { OneOf } from './core.js';
/** {open}, at the box, before it opens and before it closes. preventDefault() stops the opening; a close cannot be stopped */
export type HelpButtonDetail = OneOf<
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'help-button': { element: HTMLElement, detail: HelpButtonDetail } }
}
export {};
