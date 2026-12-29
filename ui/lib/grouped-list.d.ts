// Made by ui/types.mjs from parts/grouped-list.json. Do not edit.
import type { OneOf } from './core.js';
/** { open: true, value, item (the group), until } before the rows come; preventDefault() keeps them away. until: only with data-controlled, the promise that ends when the app has drawn the rows */
export type GroupedListDetail = OneOf<
  | { open: true, value: string, item: HTMLElement }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'grouped-list': { element: HTMLElement, detail: GroupedListDetail } }
}
export {};
