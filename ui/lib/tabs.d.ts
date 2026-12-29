// Made by ui/types.mjs from parts/tabs.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, on, item}, before the change. preventDefault() leaves the state to the app */
export type TabsDetail = OneOf<
  | { value: string, on: true, item: HTMLElement }
>;
declare module './core.js' {
  interface Parts { 'tabs': { element: HTMLElement, detail: TabsDetail } }
}
export {};
