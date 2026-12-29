// Made by ui/types.mjs from parts/switch-field.json. Do not edit.
import type { OneOf } from './core.js';
/** {valid}, before the error shows or goes. preventDefault() leaves it to the app */
export type SwitchFieldDetail = OneOf<
  | { valid: boolean }
>;
declare module './core.js' {
  interface Parts { 'switch-field': { element: HTMLElement, detail: SwitchFieldDetail } }
}
export {};
