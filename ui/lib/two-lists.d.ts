// Made by ui/types.mjs from parts/two-lists.json. Do not edit.
import type { OneOf } from './core.js';
/** before it changes. "tick": {values, on}. "add" and "take": {values, value}. "up" and "down": {values, value}. All with {does}. values: the ones that go; value: all that is chosen after it, in its order. preventDefault() stops it */
export type TwoListsDetail = OneOf<
  | { does: 'tick', values: string[], on: boolean }
  | { does: 'add' | 'take' | 'up' | 'down', values: string[], value: string[] }
>;
declare module './core.js' {
  interface Parts { 'two-lists': { element: HTMLElement, detail: TwoListsDetail } }
}
export {};
