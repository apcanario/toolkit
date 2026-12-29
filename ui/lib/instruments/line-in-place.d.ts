// Made by ui/types.mjs from instruments/line-in-place.json. Do not edit.
import type { OneOf, Id } from '../core.js';
export type PlaceLine = { who?: string, when?: string, text: string };
export type PlaceLines = { before: PlaceLine[], line: PlaceLine, after: PlaceLine[], first?: boolean, last?: boolean };
export type PlaceWords = { each: string, sides: string, over: string, under: string, all: string, gone: string, failed: string };
/** before more lines are asked for; preventDefault() keeps them away. { phase: "more", id, before, after, by }: how many there will be on each side; hand or key */
export type LineInPlaceDetail = OneOf<
  | { phase: 'more', id: Id, before: number, after: number, by: 'hand' | 'key' }
>;
declare module '../core.js' {
  interface Parts { 'line-in-place': { element: HTMLElement, detail: LineInPlaceDetail } }
}
export declare const WORDS: PlaceWords;
/** fill(part, data): the found line with three on each side; again with another id: that one */
export declare const fill: (part: Element, data: { id: Id, lines: (id: Id, before: number, after: number) => PlaceLines | null | PromiseLike<PlaceLines | null>, words?: Partial<PlaceWords> }) => void;
/** more(part): ten more on each side, by the app; no event */
export declare const more: (part: Element) => void;
export {};
