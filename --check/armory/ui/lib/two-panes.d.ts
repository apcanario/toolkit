// Made by ui/types.mjs from parts/two-panes.json. Do not edit.
import type { OneOf } from './core.js';
/** at the part, before it changes: {value, open, by, ends}. value: the place, in hundredths; when the pane closes, the place that it comes back to. open: is the first pane there? by: key, drag, press. ends: false while a drag goes on, true when it is over, and then the app keeps the place. preventDefault() leaves the bar where it is. An app that draws the part again in its listener gives it an id, and writes value into aria-valuenow: the focus and a drag then go on */
export type TwoPanesDetail = OneOf<
  | { value: number, open: boolean, by: 'key' | 'drag' | 'press', ends: boolean }
>;
declare module './core.js' {
  interface Parts { 'two-panes': { element: HTMLElement, detail: TwoPanesDetail } }
}
/** place(part, value): moves the bar in code, and opens a closed pane. It sends no event */
export declare const place: (part: Element, value: number) => void;
/** fold(part, on): closes the first pane, or opens it at the size that it had. It sends no event */
export declare const fold: (part: Element, on?: boolean) => void;
export {};
