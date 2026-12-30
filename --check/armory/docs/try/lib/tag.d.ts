// Made by ui/types.mjs from parts/tag.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, on: false, item}, before the tag goes. preventDefault() keeps it */
export type TagDetail = OneOf<
  | { value: string, on: false, item: HTMLElement }
>;
declare module './core.js' {
  interface Parts { 'tag': { element: HTMLElement, detail: TagDetail } }
}
export {};
