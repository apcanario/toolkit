// Made by ui/types.mjs from parts/text-editor.json. Do not edit.
import type { OneOf } from './core.js';
/** {html, lost, files}, before a paste or a drop goes in: html is what goes in, and clean, lost says that there was a picture, files are those of the paste. preventDefault() leaves the text as it is. {valid} comes from the field, {open} from the box */
export type TextEditorDetail = OneOf<
  | { html: string, lost: boolean, files: File[] }
  | { open: boolean }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'text-editor': { element: HTMLElement, detail: TextEditorDetail } }
}
/** htmlOf(part): the text as clean HTML, or "" */
export declare const htmlOf: (part: Element) => string;
export {};
