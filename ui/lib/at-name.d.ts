// Made by ui/types.mjs from parts/at-name.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, words, sign, option}, before a name is put in; preventDefault() leaves the text as it is. {text, sign, signal}, with data-asks: the app is asked, at the sign and 200 ms after the last letter. {valid} comes from the field */
export type AtNameDetail = OneOf<
  | { value: string, words: string, sign: string, option: HTMLElement }
  | { text: string, sign: string, signal: AbortSignal }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'at-name': { element: HTMLElement, detail: AtNameDetail } }
}
/** namesIn(part): those who are named, in the order of the text: [{value, words, sign, from, to}]. For a link round each name where the text is read */
export declare const namesIn: (el: Element) => { value: string, words: string, sign: string, from: number, to: number }[];
export {};
