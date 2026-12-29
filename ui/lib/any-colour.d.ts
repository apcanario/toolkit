// Made by ui/types.mjs from parts/any-colour.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, hue, strength, light}, before the library writes a value: value as "#2f6f8f", hue from 0 to 360, the two others from 0 to 1. preventDefault() leaves the input as it is. From the box: {open}, and preventDefault() keeps it closed. {valid} comes from the field */
export type AnyColourDetail = OneOf<
  | { value: string, hue: number, strength: number, light: number }
  | { open: boolean }
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'any-colour': { element: HTMLElement, detail: AnyColourDetail } }
}
/** read(text): "#rrggbb" for each text that is a colour, or null */
export declare const read: (text: string) => string | null;
export {};
