// Made by ui/types.mjs from parts/history.json. Do not edit.
import type { OneOf } from './core.js';
/** {more: true}, when more is pressed; preventDefault() stops it. The app puts the next events in and sets e.detail.until to the promise of that. Until then more is busy. When it fails, or gives false, the words of failed show. With no more to come the app hides more before the promise ends */
export type HistoryDetail = OneOf<
  | { more: true }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'history': { element: HTMLElement, detail: HistoryDetail } }
}
export {};
