// Made by ui/types.mjs from instruments/queued-switch.json. Do not edit.
import type { OneOf } from '../core.js';
/** { phase, on, value, item (the channel) } before each change; preventDefault() keeps it as it is. phase: wait (a tap chose), back (a second tap took it back), turn (the bar is here). on: what it will be, or what it stays. Only turn changes what is on */
export type QueuedSwitchDetail = OneOf<
  | { phase: 'wait' | 'back' | 'turn', on: boolean, value: string, item: HTMLElement }
>;
declare module '../core.js' {
  interface Parts { 'queued-switch': { element: HTMLElement, detail: QueuedSwitchDetail } }
}
/** bar(within): of the app, at each bar line: all that wait in this part, or in this element, turn in one task. When the clock of the app stands still, the app calls it after the event, in a microtask */
export declare const bar: (within: Element | Document) => void;
export {};
