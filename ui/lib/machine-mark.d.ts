// Made by ui/types.mjs from parts/machine-mark.json. Do not edit.
import type { OneOf } from './core.js';
/** {open}, at the box, before it opens and before it closes. preventDefault() stops the opening; a close cannot be stopped */
export type MachineMarkDetail = OneOf<
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'machine-mark': { element: HTMLElement, detail: MachineMarkDetail } }
}
export {};
