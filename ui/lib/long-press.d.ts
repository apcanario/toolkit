// Made by ui/types.mjs from parts/long-press.json. Do not edit.
import type { OneOf } from './core.js';
/** { hold }: "press" when it was held, "key" when a key asked. It changes nothing: the app opens its menu or sheet. preventDefault() on a press: it was no hold, and the click at its end is a tap again */
export type LongPressDetail = OneOf<
  | { hold: 'press' | 'key' }
>;
declare module './core.js' {
  interface Parts { 'long-press': { element: HTMLElement, detail: LongPressDetail } }
}
export {};
