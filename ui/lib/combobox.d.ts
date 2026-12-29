// Made by ui/types.mjs from parts/combobox.json. Do not edit.
import type { OneOf, Id } from './core.js';
export type ComboboxWords = { label: string, name: string, options: (string | { words: string, value?: Id, off?: boolean })[], none: string, open?: string, value?: Id, hint?: string, error?: string, required?: boolean, id?: string };
/** {value, words, option}, before one is picked, and with an empty value and option null when a person writes other words. {text, signal}, with data-asks: the app is asked, when the list opens and 200 ms after the last letter. {valid}, before the error shows or goes. preventDefault() leaves it to the app */
export type ComboboxDetail = OneOf<
  | { value: string, words: string, option: HTMLElement | null }
  | { text: string, signal: AbortSignal }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'combobox': { element: HTMLElement, detail: ComboboxDetail } }
}
/** make(words): the field with its list from words and answers, with this markup, for you to put into the page: label, name (of the value in a form), options and none. An option is its words, or {words, value, off}; with no value, or a blank one, the words are the value. Optional: open, the name of the button; value, that of an answer in options; hint; error; required; id, of the input. Each word goes in as text, never as HTML. For answers that a server finds write the markup by hand */
export declare const make: (words: ComboboxWords) => HTMLElement;
/** open(el): open the list in code. False: the field is off */
export declare const open: (el: Element) => boolean;
export {};
