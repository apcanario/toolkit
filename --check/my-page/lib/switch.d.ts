// Made by ui/types.mjs from parts/switch.json. Do not edit.
import type { OneOf } from './core.js';
/** {on}, before the change. preventDefault() leaves the state to the app */
export type SwitchDetail = OneOf<
  | { on: boolean }
>;
declare module './core.js' {
  interface Parts { 'switch': { element: HTMLButtonElement, detail: SwitchDetail } }
}
export {};
