// Made by ui/types.mjs from instruments/strip.json. Do not edit.
import type {} from '../core.js';
export type StripData = { w: number, h: number, low: number, high: number, notes: number[], on?(step: number): boolean, name?(step: number): string };
export type StripView = { w: number, h: number, ticks: { step: number, x: number, on: boolean }[], notes: { value: number, i: number, x: number }[] };
export type StripLook = { frame?(part: Element, view: StripView, still: boolean, now: number): void };
declare module '../core.js' {
  interface Parts { 'strip': { element: HTMLElement } }
}
/** feed(part, ask): ask(part) gives the data. It is asked at each draw() */
export declare const feed: (part: Element, ask: (part: Element) => StripData | null | undefined) => void;
/** wear(part, look): a drawing of your own: { frame(part, view, still, now) }; gives back off(). With none the base draws it in the colours of the theme (draw/strip-ink.js), and draws it again when these change; null: that one again */
export declare const wear: (part: Element, look: StripLook | null) => () => void;
/** draw(part, now): draws now, one time, and writes the words that are new. The app calls it in its own frame. Nothing runs by itself */
export declare const draw: (part: Element, now?: number) => void;
/** isStill(part): for a look */
export declare const isStill: (part: Element) => boolean;
export {};
