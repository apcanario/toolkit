// Made by ui/types.mjs from parts/contents.json. Do not edit.
import type { OneOf } from './core.js';
/** {at, link, by: "scroll"}, before the change. Not when the app writes data-at */
export type ContentsDetail = OneOf<
  | { at: number, link: HTMLAnchorElement, by: 'scroll' }
>;
declare module './core.js' {
  interface Parts { 'contents': { element: HTMLElement, detail: ContentsDetail } }
}
export {};
