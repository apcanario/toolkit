// Made by ui/types.mjs from parts/message-list.json. Do not edit.
import type { OneOf } from './core.js';
/** {does: "again", text, value}: send this message again. The component sets data-is="waits". Set e.detail.until to the promise of your write: it ends in no words, or in "failed" when the promise breaks or gives false. With no promise you write data-is yourself */
export type MessageListDetail = OneOf<
  | { does: 'again'; text: string; value?: string; until?: Promise<unknown> }
>;
declare module './core.js' {
  interface Parts { 'message-list': { element: HTMLElement, detail: MessageListDetail } }
}
export {};
