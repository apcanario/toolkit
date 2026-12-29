// Made by ui/types.mjs from parts/gallery.json. Do not edit.
import type { OneOf } from './core.js';
/** { value, item, until } of the gallery itself (look at e.target: the one of its choice goes through it too), before the change. preventDefault() keeps the large picture; to keep the choice too, the app does the same on the event of the choice. A listener that wants the old picture to go first sets e.detail.until to a promise: the new file is asked for when it ends, also when it fails. Of two fast taps the second one counts. When the app has filled the gallery with other pictures before that, the old choice does nothing */
export type GalleryDetail = OneOf<
  | { value: string, item: HTMLButtonElement }
  | { value: string, on: boolean, item: HTMLElement }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'gallery': { element: HTMLElement, detail: GalleryDetail } }
}
/** show(el, item): brings the picture of an item, also of one that is chosen already */
export declare const show: (el: Element, item: HTMLButtonElement) => void;
export {};
