// Made by ui/types.mjs from parts/theme.json. Do not edit.
import type { OneOf } from './core.js';
/** {value}, "dark" or "light", before the change */
export type ThemeDetail = OneOf<
  | { value: 'dark' | 'light' }
>;
declare module './core.js' {
  interface Parts { 'theme': { element: HTMLButtonElement, detail: ThemeDetail } }
}
export {};
