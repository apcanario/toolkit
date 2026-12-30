// Made by ui/types.mjs from parts/one-time-code.json. Do not edit.
import type { OneOf } from './core.js';
/** {value}, one time when the last character is there: typed, pasted or put in by the phone. The app can send the form now. {valid} comes from the field */
export type OneTimeCodeDetail = OneOf<
  | { value: string }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'one-time-code': { element: HTMLElement, detail: OneTimeCodeDetail } }
}
/** refuse(el, words): the server said no. The words stand in the error, all of the code is marked and has the focus; with the first change they go. They need the error of the field; with none the browser shows them */
export declare const refuse: (el: HTMLElement, words: string) => void;
export {};
