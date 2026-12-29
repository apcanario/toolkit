// Made by ui/types.mjs from parts/sheet.json. Do not edit.
import type { OneOf } from './core.js';
/** only with data-controlled: {open}, before it opens and before it closes. The app does it */
export type SheetDetail = OneOf<
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'sheet': { element: HTMLDialogElement, detail: SheetDetail } }
}
export {};
