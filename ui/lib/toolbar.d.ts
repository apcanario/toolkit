// Made by ui/types.mjs from parts/toolbar.json. Do not edit.
import type { OneOf } from './core.js';
/** of the part button ({on}, a tool that stays on) and of the part menu ({value, on, item}); the toolbar has none of its own */
export type ToolbarDetail = OneOf<
  | { on: boolean }
  | { value: string, on: boolean, item: HTMLElement }
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'toolbar': { element: HTMLElement, detail: ToolbarDetail } }
}
export {};
