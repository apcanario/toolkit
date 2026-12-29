// Made by ui/types.mjs from parts/breadcrumbs.json. Do not edit.
import type { OneOf, Plural } from './core.js';
export type BreadcrumbsWords = { name: string, steps: { words: string, href: string }[], here?: string, between?: string | Plural };
/** {open}, at the fold, before its box opens and before it closes. preventDefault() stops the opening */
export type BreadcrumbsDetail = OneOf<
  | { open: boolean }
>;
declare module './core.js' {
  interface Parts { 'breadcrumbs': { element: HTMLElement, detail: BreadcrumbsDetail } }
}
/** make(words): the line from its pages, with this markup, for you to put into the page: name, that of the line, and steps, the pages over this one, the top one first, each {words, href}. Optional: here, the name of this page; between, the name of the button for the steps in the middle, as "{count} steps between", or a form for each plural of the language of the page, as {one, other}. With no between nothing folds. Each word goes in as text, never as HTML, and an href with another scheme than http, https, mailto, tel or that of your page, as javascript:, is left out */
export declare const make: (words: BreadcrumbsWords) => HTMLElement;
export {};
