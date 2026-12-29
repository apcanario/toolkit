// Made by ui/types.mjs from parts/checkbox.json. Do not edit.
import type { OneOf } from './core.js';
/** {on}, after a tap on the leader and before the others turn. preventDefault() leaves them as they are */
export type CheckboxDetail = OneOf<
  | { on: boolean }
>;
declare module './core.js' {
  interface Parts { 'checkbox': { element: HTMLElement, detail: CheckboxDetail } }
}
export {};
