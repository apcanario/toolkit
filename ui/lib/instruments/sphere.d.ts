// Made by ui/types.mjs from instruments/sphere.json. Do not edit.
import type { OneOf, Id, Role, Plural } from '../core.js';
export type SpherePoint = { id: Id, name: string, group: Id, size?: number, named?: boolean, state?: 'full' | 'ring' | 'dashed' | 'hole' };
export type SphereLink = [a: Id, b: Id, weight?: number, word?: string];
export type SphereWords = { lang: string, point: string, link: string, note: string, links: Plural, linked: string, groups: string, states: { full?: string, ring?: string, dashed?: string, hole?: string } };
export type SphereSpot = { q: number, x: number, y: number, r: number, near?: boolean, keep?: { x: number, y: number, wide: number, tall: number }, moving?: boolean };
export type SphereBall = { [name: string]: any };
export type SphereLook = { frame?(part: Element, ball: SphereBall, still: boolean, now: number): unknown, whole?: boolean };
/** before the change; preventDefault() keeps it from the screen. { phase: "choose", id, point, by }, { phase: "back", id: null, point, by }, { phase: "group", group, on, by }: when the group of the chosen point goes, the choice goes with it and there is no "back"; ask chosen(). fill() can be called while an event is heard. by: hand, key, click (a screen reader) */
export type SphereDetail = OneOf<
  | { phase: 'choose', id: Id, point: SpherePoint, by: 'hand' | 'key' | 'click' }
  | { phase: 'back', id: null, point: SpherePoint, by: 'hand' | 'key' | 'click' }
  | { phase: 'group', group: Id, on: boolean, by: 'hand' }
>;
declare module '../core.js' {
  interface Parts { 'sphere': { element: HTMLElement, detail: SphereDetail } }
}
export declare const WORDS: SphereWords;
/** fill(part, { points, links, groups, words, scale }): the data; the same call again brings other data, and what is chosen stays when it is still there */
export declare const fill: (part: Element, data: { points: SpherePoint[], links?: SphereLink[], groups?: { id: Id, name: string, role?: Role }[], words?: Partial<SphereWords>, scale?: 'log' | '' }) => void;
/** select(part, id): chosen by the app, with no event; null: all go back. A group that is put away comes back for it */
export declare const select: (part: Element, id: Id | null) => void;
/** focus(part, id): a point comes to the front and is not chosen */
export declare const focus: (part: Element, id: Id) => void;
/** groups(part, ids): only these groups are seen; null: all */
export declare const groups: (part: Element, ids: Id[] | null) => void;
/** chosen(part): the id, or null */
export declare const chosen: (part: Element) => Id | null;
/** wear(part, look): a drawing of your own; with none the base draws the ball (draw/sphere-ink.js): { frame(part, ball, still, now), whole }. ball has the points from the back to the front, and what draws many of them at once: skin, map, make, write, dust, dots, line, bow, quiet, form, sign, ink. whole: the look stands on whole dots, so a small ball is not a large one made small */
export declare const wear: (part: Element, look: SphereLook | null) => () => void;
/** place(part, spot): the ball is in a corner of its stage, or on the way there: { q, x, y, r, near, keep, moving }; null: it has the stage. sphere-swap does it */
export declare const place: (part: HTMLElement, spot: SphereSpot | null) => void;
export {};
