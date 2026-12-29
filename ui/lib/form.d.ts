// Made by ui/types.mjs from parts/form.json. Do not edit.
import type { OneOf } from './core.js';
/** {valid, wrong}, each time a person sends the form, before the list shows or goes. wrong: the fields, in the order of the page. preventDefault() leaves the list to the app; a wrong form stays here all the same */
export type FormDetail = OneOf<
  | { valid: boolean, wrong: HTMLElement[] }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'form': { element: HTMLFormElement, detail: FormDetail } }
}
/** look(form): look at all answers now, show the list and bring the focus to it, in code: after a server said no, and the app wrote setCustomValidity() at the field. True: each one is right */
export declare const look: (form: HTMLFormElement) => boolean;
export {};
