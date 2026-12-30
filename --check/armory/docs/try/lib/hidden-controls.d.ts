// Made by ui/types.mjs from parts/hidden-controls.json. Do not edit.
import type { OneOf } from './core.js';
/** { hidden, by } before the change, in the task of the touch or of the timer; preventDefault() keeps it as it is. by: touch, key, or time (data-after). After a no to `time` the app is asked again after the same seconds */
export type HiddenControlsDetail = OneOf<
  | { hidden: boolean, by: 'touch' | 'key' | 'time' }
>;
declare module './core.js' {
  interface Parts { 'hidden-controls': { element: HTMLElement, detail: HiddenControlsDetail } }
}
/** stay(part): the seconds begin again now: when something of the app ends that held the controls */
export declare const stay: (part: Element) => void;
export {};
