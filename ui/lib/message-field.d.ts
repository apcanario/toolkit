// Made by ui/types.mjs from parts/message-field.json. Do not edit.
import type { OneOf } from './core.js';
/** {text}: send it. The text has no spaces or lines at its ends. The field is empty right after it; preventDefault() keeps the words. After you set value, call sync() */
export type MessageFieldDetail = OneOf<
  | { text: string }
>;
declare module './core.js' {
  interface Parts { 'message-field': { element: HTMLElement, detail: MessageFieldDetail } }
}
export {};
