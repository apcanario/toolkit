// Made by ui/types.mjs from parts/pick-in-levels.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, way, item}, before a new value is written: way has the values of the branches above it. preventDefault() leaves the field as it is. {into, way, item}, before a branch opens or one goes back: into is the value of the branch, "" for the first level; preventDefault() leaves the levels as they are. For an empty level the app brings the options, and can give its promise in detail.until: when it ends and nothing came, the words of fault show, and until then the app is not asked again. With no promise it is asked each time that a person opens the empty level. From the box: {open}, and preventDefault() keeps it closed. {valid} comes from the field */
export type PickInLevelsDetail = OneOf<
  | { value: string, way: string[], item: HTMLElement }
  | { into: string, way: string[], item: HTMLElement | null }
  | { open: boolean }
  | { valid: boolean }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'pick-in-levels': { element: HTMLElement, detail: PickInLevelsDetail } }
}
export {};
