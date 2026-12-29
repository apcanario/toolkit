// Made by ui/types.mjs from parts/combobox.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, words, option}, before one is picked, and with an empty value and option null when a person writes other words. {text, signal}, with data-asks: the app is asked, when the list opens and 200 ms after the last letter. {valid}, before the error shows or goes. preventDefault() leaves it to the app */
export type ComboboxDetail = OneOf<
  | { value: string, words: string, option: HTMLElement | null }
  | { text: string, signal: AbortSignal }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'combobox': { element: HTMLElement, detail: ComboboxDetail } }
}
/** open(el): open the list in code. False: the field is off */
export declare const open: (el: Element) => boolean;
export {};
