// Made by ui/types.mjs from instruments/trail-reader.json. Do not edit.
import type { OneOf, Id } from '../core.js';
export type TrailName = string | { name: string, kind?: string } | void;
/** before the change; preventDefault() keeps the page. { id, from, by }: by is link, back, or app for open(). For a close { id: null, from, by }: by is close, or app for close() */
export type TrailReaderDetail = OneOf<
  | { id: string, from: string | null, by: 'link' | 'back' | 'app' }
  | { id: null, from: string, by: 'close' | 'app' }
>;
declare module '../core.js' {
  interface Parts { 'trail-reader': { element: HTMLElement, detail: TrailReaderDetail } }
}
export declare const WORDS: { failed: string };
/** fill(part, { draw, words }): how a page is drawn; the way and the page stay */
export declare const fill: (part: Element, data: { draw: (id: string, body: HTMLElement) => TrailName | PromiseLike<TrailName>, words?: { failed?: string } }) => void;
/** open(part, id, { opener, quiet }): opens a page from anywhere. opener: what gets the focus after the close; with none, what has it now; when that is gone, the first thing in beside. quiet: true for a page that is open from the start: the focus stays where it is */
export declare const open: (part: Element, id: Id, how?: { opener?: HTMLElement, quiet?: boolean }) => boolean;
/** back(part): one page back. false: there is none to go back to, and nothing happened */
export declare const back: (part: Element) => boolean;
/** close(part): closes, and forgets the way */
export declare const close: (part: Element) => void;
/** at(part), way(part): the id of the page, or null; the ids that lead back */
export declare const at: (part: Element) => string | null;
/** at(part), way(part): the id of the page, or null; the ids that lead back */
export declare const way: (part: Element) => string[];
export {};
