// Made by ui/types.mjs from parts/error-page.json. Do not edit.
import type { OneOf } from './core.js';
/** {action: true} when the button is pressed, before anything changes. preventDefault() leaves it to the app. With e.detail.until, a promise, the button is busy; when it fails or gives false, the words of again stand there. When it is good the app shows the page */
export type ErrorPageDetail = OneOf<
  | { action: true }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'error-page': { element: HTMLElement, detail: ErrorPageDetail } }
}
export {};
