// Made by ui/types.mjs from parts/tag-field.json. Do not edit.
import type { OneOf } from './core.js';
/** that of the multiselect: {value, on, values, words, option}, before one is picked or goes, however it goes. preventDefault() keeps it. The tag sends its own before it, {value, on: false, item}: preventDefault() there keeps it too */
export type TagFieldDetail = OneOf<
  | { value: string, on: boolean, values: string[], words: string | undefined, option: HTMLElement | null }
  | { values: string[], on: boolean, option: null }
  | { text: string, signal: AbortSignal }
  | { valid: boolean }
  | { value: string, on: false, item: HTMLElement }
>;
declare module './core.js' {
  interface Parts { 'tag-field': { element: HTMLElement, detail: TagFieldDetail } }
}
export {};
