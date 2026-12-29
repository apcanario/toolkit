// Made by ui/types.mjs from parts/multiselect.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, on, values, words, option}, before one is picked or taken away: values is what there will be. {values, on, option: null}, before all or none. {text, signal}, with data-asks: the app is asked, when the list opens and 200 ms after the last letter. {valid}, before the error shows or goes. preventDefault() leaves it to the app: with it the app can hold a greatest number */
export type MultiselectDetail = OneOf<
  | { value: string, on: boolean, values: string[], words: string | undefined, option: HTMLElement | null }
  | { values: string[], on: boolean, option: null }
  | { text: string, signal: AbortSignal }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'multiselect': { element: HTMLElement, detail: MultiselectDetail } }
}
/** open(el): open the list in code. False: the field is off */
export declare const open: (el: Element) => boolean;
export {};
