// Made by ui/types.mjs from parts/commands.json. Do not edit.
import type { OneOf } from './core.js';
/** {open: true, item} before it opens and {open: false} before it closes; preventDefault() keeps it as it is. When a command is chosen: first {open: false, value}, then the list closes and the focus goes back, and then {value, item}: now the app runs it. So a command can open a dialog or move the focus. For a link, preventDefault() at {value, item} keeps the browser from following it. With data-asks: {text, signal}, when it opens and 200 ms after the last letter */
export type CommandsDetail = OneOf<
  | { open: true, item: HTMLElement | null }
  | { open: false, value?: string }
  | { value: string, item: HTMLElement }
  | { text: string, signal: AbortSignal }
>;
declare module './core.js' {
  interface Parts { 'commands': { element: HTMLDialogElement, detail: CommandsDetail } }
}
/** show(el): open it in code. The focus goes back to what has it now */
export declare const show: (el: HTMLDialogElement, opener?: Element | null) => void;
/** hide(el): close it in code */
export declare const hide: (el: HTMLDialogElement) => void;
export {};
