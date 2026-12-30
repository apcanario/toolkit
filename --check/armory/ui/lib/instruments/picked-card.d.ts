// Made by ui/types.mjs from instruments/picked-card.json. Do not edit.
import type { OneOf, Role } from '../core.js';
export type CardThing = { id: string, kind?: string, role?: Role, name: string, line?: string, near?: { id: string, name: string, role?: Role }[], actions?: { id: string, name: string }[] };
/** { phase: "go", id, from, by }: a tag; nothing changes until the app calls show(). { phase: "act", act, id, by }: an action. { phase: "back", id, by }: before the card goes; preventDefault() keeps it. by: hand, key, back (the way back of a phone) */
export type PickedCardDetail = OneOf<
  | { phase: 'go', id: string, from: string, by: 'hand' | 'key' }
  | { phase: 'act', act: string, id: string, by: 'hand' | 'key' }
  | { phase: 'back', id: string, by: 'hand' | 'key' | 'back' }
>;
declare module '../core.js' {
  interface Parts { 'picked-card': { element: HTMLElement, detail: PickedCardDetail } }
}
/** show(part, thing, { focus, from }): the card of this thing, with no event. The focus goes to the card and the page does not move; from: what gets the focus back, else what had it. focus: false: the focus stays, and the live region says the thing; only when it was on a tag that goes, it is on the card */
export declare const show: (part: Element, thing: CardThing, how?: { focus?: boolean, from?: HTMLElement }) => void;
/** close(part): the card goes, with no event. The focus goes back when it was in the card */
export declare const close: (part: Element) => void;
/** shown(part): the id, or null */
export declare const shown: (part: Element) => string | null;
export {};
