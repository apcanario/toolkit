// Made by ui/types.mjs from instruments/radar.json. Do not edit.
import type { OneOf } from '../core.js';
export type RadarData = { w: number, h: number, rings: number[][], marks?: boolean[], hits?: { ring: number, dot: number, at: number }[], time?: number, life?: number };
export type RadarView = { w: number, h: number, side: number, left: number, top: number, centre: number, radius: number, marks: { at: number, on: boolean }[], rings: { radius: number, level: number, dots: { at: number, level: number }[] }[] };
export type RadarLook = { frame?(part: Element, view: RadarView, still: boolean, now: number): void };
/** { on, index, value, by, item } in the task of the input, before the change; preventDefault() keeps the state. index counts from 0. by: hand (when the finger comes down; with data-swipe="page" when it goes up), click (a key, a screen reader or a script) */
export type RadarDetail = OneOf<
  | { on: boolean, index: number, value: string, by: 'hand' | 'click', item: HTMLElement }
>;
declare module '../core.js' {
  interface Parts { 'radar': { element: HTMLElement, detail: RadarDetail } }
}
/** feed(part, ask): ask(part) gives the data. It is asked at each draw() */
export declare const feed: (part: Element, ask: (part: Element) => RadarData | null | undefined) => void;
/** wear(part, look): a drawing of your own: { frame(part, view, still, now) }; gives back off(). With none the base draws it in the colours of the theme (draw/radar-ink.js), and draws it again when these change; null: that one again */
export declare const wear: (part: Element, look: RadarLook | null) => () => void;
/** draw(part, now): draws now, one time. The app calls it in its own frame, so more parts can be drawn in one. Nothing runs by itself */
export declare const draw: (part: Element, now?: number) => void;
/** marksOf(part), isStill(part): for a look and for the app */
export declare const marksOf: (part: Element) => HTMLElement[];
/** marksOf(part), isStill(part): for a look and for the app */
export declare const isStill: (part: Element) => boolean;
export {};
