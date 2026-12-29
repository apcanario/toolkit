// Made by ui/types.mjs from instruments/filter-rail.json. Do not edit.
import type { OneOf, Role } from '../core.js';
export type RailItem = { id: string, name: string, role?: Role, count?: number, state?: 'full' | 'ring' | 'dashed' | 'hole', ways?: [string, string] };
export type RailSection = { id: string, name: string, kind?: 'order', items: RailItem[] };
export type RailOrder = { id: string | null, way: 0 | 1 };
export type RailSet = { [section: string]: string[] | RailOrder };
export type RailWords = { rail: string, count: string, every: string, all: string, none: string, which: string };
/** before the change; preventDefault() keeps it from the screen. { phase: "set", section, set }: set is the whole of what is on, in all sections, whatever was tapped. The app puts it on its data and stores it */
export type FilterRailDetail = OneOf<
  | { phase: 'set', section: string, set: RailSet }
>;
declare module '../core.js' {
  interface Parts { 'filter-rail': { element: HTMLElement, detail: FilterRailDetail } }
}
export declare const WORDS: RailWords;
/** fill(part, { sections, set, words }): the data; the same call again brings other data: what a person put away stays away, what is new is on, and the focus stays on its row. It can be called while the event is heard */
export declare const fill: (part: Element, data: { sections: RailSection[], set?: RailSet, words?: Partial<RailWords> }) => void;
/** set(part, set): by the app, with no event; a part of a set is enough */
export declare const set: (part: Element, set: RailSet) => void;
/** chosen(part): the whole set, a copy */
export declare const chosen: (part: Element) => RailSet;
/** close(part): the list goes */
export declare const close: (part: Element) => void;
export {};
