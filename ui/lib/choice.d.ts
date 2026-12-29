// Made by ui/types.mjs from parts/choice.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, on, item}, before the change. preventDefault() leaves the state to the app */
export type ChoiceDetail = OneOf<
  | { value: string, on: boolean, item: HTMLElement }
>;
declare module './core.js' {
  interface Parts { 'choice': { element: HTMLElement, detail: ChoiceDetail } }
}
export {};
