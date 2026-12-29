// Made by ui/types.mjs from parts/disclosure.json. Do not edit.
import type { OneOf } from './core.js';
/** {open}, before the change, when a person opens or closes it. Not for one that the browser closes for its `name`. A listener that folds the body first sets e.detail.until to a promise (`body.animate(…).finished`): `open` goes when the promise ends, also when it fails; a tap before that sends {open: true} and the body stays. Until then a screen reader hears "expanded". A front end that folds in CSS alone needs none of this: ::details-content with transition-behavior: allow-discrete */
export type DisclosureDetail = OneOf<
  | { open: boolean }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'disclosure': { element: HTMLElement, detail: DisclosureDetail } }
}
export {};
