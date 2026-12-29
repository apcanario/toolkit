// Made by ui/types.mjs from parts/act-on-many.json. Do not edit.
import type { OneOf } from './core.js';
/** on the part: {act, tool}: the value of the tool and the tool, also when a person chose its item in the menu. {clear: true} and {every: true}: the app writes the new number, or pick-rows does. The events of the menu come up too: look at e.target */
export type ActOnManyDetail = OneOf<
  | { act: string | null, tool: HTMLElement }
  | { clear: true }
  | { every: true }
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'act-on-many': { element: HTMLElement, detail: ActOnManyDetail } }
}
export {};
