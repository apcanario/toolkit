// Made by ui/types.mjs from parts/message-to-close.json. Do not edit.
import type { OneOf } from './core.js';
/** {open: false, message} when the cross is pressed, {action: true, message} when the button is, each before anything changes. preventDefault() leaves it to the app. With e.detail.until, a promise, the button is busy; when it is good the message goes, when it fails or gives false the message says so. An app that draws the page again after the listener sets the focus itself */
export type MessageToCloseDetail = OneOf<
  | { open: false, message: HTMLElement }
  | { action: true, message: HTMLElement }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'message-to-close': { element: HTMLElement, detail: MessageToCloseDetail } }
}
export {};
