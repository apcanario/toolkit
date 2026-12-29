// Made by ui/types.mjs from instruments/dial.json. Do not edit.
import type { OneOf } from '../core.js';
/** { value, at, by, fine, item } before each change, in the task of the input; preventDefault() keeps the value. by: hand, home (the double tap), key, wheel, type, click (a screen reader). at: 0 to 1 */
export type DialDetail = OneOf<
  | { value: number, at: number, by: 'hand' | 'home' | 'key' | 'wheel' | 'type' | 'click', fine: boolean, item: HTMLInputElement }
>;
declare module '../core.js' {
  interface Parts { 'dial': { element: HTMLElement, detail: DialDetail } }
}
export {};
