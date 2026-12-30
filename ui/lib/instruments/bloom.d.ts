// Made by ui/types.mjs from instruments/bloom.json. Do not edit.
import type { OneOf } from '../core.js';
export type BloomPick = { stage: number, line: number };
export type BloomData = { w: number, h: number, turn: number, length: number, stages: number, lines: number, low: number, high: number, at(turn: number): number[], chosen?: BloomPick | null };
export type BloomView = { w: number, h: number, head: number, y(value: number): number, heights: number[], lines: number, stages: { n: number, stage: number, from: number, to: number }[], past: [x: number, values: number[]][], next: [x: number, values: number[]][], chosen: BloomPick | null };
export type BloomLook = { frame?(part: Element, view: BloomView, still: boolean, now: number): void };
/** { stage, line, by, item } in the task of the input, before the change; preventDefault() keeps it as it was. From 0; -1 is none. by: hand (when the finger comes down; with data-swipe="page" when it goes up), key, click (a screen reader). It comes for each tap, also when the same is picked again */
export type BloomDetail = OneOf<
  | { stage: number, line: number, by: 'hand' | 'key' | 'click', item: HTMLElement }
>;
declare module '../core.js' {
  interface Parts { 'bloom': { element: HTMLElement, detail: BloomDetail } }
}
/** feed(part, ask): ask(part) gives the data. It is asked at each draw() and at each touch, so a touch takes the line where it is at that moment */
export declare const feed: (part: Element, ask: (part: Element) => BloomData | null | undefined) => void;
/** wear(part, look): a drawing of your own: { frame(part, view, still, now) }; gives back off(). With none the base draws it in the colours of the theme (draw/bloom-ink.js), and draws it again when these change; null: that one again */
export declare const wear: (part: Element, look: BloomLook | null) => () => void;
/** draw(part, now): draws now, one time. The app calls it in its own frame. Nothing runs by itself */
export declare const draw: (part: Element, now?: number) => void;
/** choose(part, stage, line): the app picks, or nothing with -1; no event. The app calls it too when the number of stages is another one */
export declare const choose: (part: Element, stage?: number, line?: number) => void;
/** hit(part, x, y): what a tap at this place of the drawing would pick */
export declare const hit: (part: Element, x: number, y: number) => BloomPick;
/** chosenOf(part), isStill(part): for a look and for the app */
export declare const chosenOf: (part: Element) => BloomPick;
/** chosenOf(part), isStill(part): for a look and for the app */
export declare const isStill: (part: Element) => boolean;
export {};
