// Made by ui/types.mjs from parts/copy.json. Do not edit.
import type { OneOf } from './core.js';
/** {text}, before it is copied */
export type CopyDetail = OneOf<
  | { text: string }
>;
declare module './core.js' {
  interface Parts { 'copy': { element: HTMLElement, detail: CopyDetail } }
}
export {};
