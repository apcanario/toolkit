// Made by ui/types.mjs from parts/tiles.json. Do not edit.
import type { OneOf } from './core.js';
/** { value, open, item, by } of the part itself (look at e.target: that of a part in a panel goes through it too), before the change; by is "tile", "close" or "key". One event when a tile takes the place of another: { open: true } for the new one. preventDefault() leaves the state to the app. What an app does with the open panel (scroll to it, write the address) it does in queueMicrotask() in its listener: then the panel is there */
export type TilesDetail = OneOf<
  | { value: string, open: boolean, item: HTMLElement, by: 'tile' | 'close' | 'key' }
>;
declare module './core.js' {
  interface Parts { 'tiles': { element: HTMLElement, detail: TilesDetail } }
}
export {};
