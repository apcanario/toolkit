// Made by ui/types.mjs from parts/drawer.json. Do not edit.
import type { OneOf } from './core.js';
/** {open, group}, before the change; group is null for the drawer itself. For a group also closes: the groups that fold because this one opens. Not for unfold() */
export type DrawerDetail = OneOf<
  | { open: boolean, group: null }
  | { open: boolean, group: HTMLElement, closes: HTMLElement[] }
>;
declare module './core.js' {
  interface Parts { 'drawer': { element: HTMLElement, detail: DrawerDetail } }
}
/** shut(drawer): closes it and leaves the focus alone: before the app shows another page, and before it takes the drawer out of the page */
export declare const shut: (drawer: Element) => boolean;
/** unfold(group): opens the group of the page that one is on, with no event */
export declare const unfold: (group: Element) => void;
export {};
