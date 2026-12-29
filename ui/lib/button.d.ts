// Made by ui/types.mjs from parts/button.json. Do not edit.
import type { OneOf } from './core.js';
/** {on}, before the change; only with aria-pressed. preventDefault() leaves the state to the app */
export type ButtonDetail = OneOf<
  | { on: boolean }
>;
declare module './core.js' {
  interface Parts { 'button': { element: HTMLElement, detail: ButtonDetail } }
}
export {};
