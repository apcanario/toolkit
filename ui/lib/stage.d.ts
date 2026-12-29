// Made by ui/types.mjs from parts/stage.json. Do not edit.
import type { OneOf } from './core.js';
export type StagePlace = { zoom: number, x: number, y: number, scale: number };
export type StageOver = { edge?: () => number, lays?: (work: DOMRect, view: DOMRect) => void, takes?: (e: PointerEvent) => { to(e: PointerEvent): void, end(e: PointerEvent): unknown, back(): void } | null };
/** {zoom, x, y, scale}, at the part, when it has come to rest at another size or place, also after the room for it has changed. Not on the way, and not after place(). It stops nothing */
export type StageDetail = OneOf<
  | { zoom: number, x: number, y: number, scale: number }
>;
declare module './core.js' {
  interface Parts { 'stage': { element: HTMLElement, detail: StageDetail } }
}
/** placeOf(el): where one is: zoom, 1 is all of it; x and y, 0 to 1, the point of the work in the middle of the place; scale, how large the work is against its own size */
export declare const placeOf: (el: Element) => StagePlace;
/** place(el, {zoom, x, y}): puts it there, and sends nothing. With no second argument all of the work is in view: for the next page */
export declare const place: (el: Element, to?: { zoom?: number, x?: number, y?: number }) => void;
/** over(el, one, {edge, lays, takes}): for a component that lies over the work, as `handles`: one, its element in the view; edge(), px that stay free round the work; lays(work, view), it has another size or place; takes(e), is this press for it: { to(e), end(e), back() } or null */
export declare const over: (el: Element, one: Element, does: StageOver) => void;
export {};
