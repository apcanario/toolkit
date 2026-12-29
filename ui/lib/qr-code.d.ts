// Made by ui/types.mjs from parts/qr-code.json. Do not edit.
import type { OneOf } from './core.js';
/** { again: true } on the part, after a press on the button. The part waits then, until the app has brought a new address or text and taken data-is away; it can do so at once, in the listener. One that draws the whole part again there gives it an id, or the focus is lost. preventDefault() keeps the old state */
export type QrCodeDetail = OneOf<
  | { again: true }
>;
declare module './core.js' {
  interface Parts { 'qr-code': { element: HTMLElement, detail: QrCodeDetail } }
}
/** codeOf(text, level): the code of a text as rows of 0 and 1, or null when it is too long */
export declare const codeOf: (text: string, level?: 'L' | 'M' | 'Q' | 'H') => { rows: (0 | 1)[][], version: number, level: 'L' | 'M' | 'Q' | 'H', mask: number } | null;
/** pathOf(code): the same as a path of an svg, with its viewBox */
export declare const pathOf: (code: { rows: (0 | 1)[][] }) => { d: string, box: string, count: number };
export {};
