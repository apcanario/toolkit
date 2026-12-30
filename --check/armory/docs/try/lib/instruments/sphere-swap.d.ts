// Made by ui/types.mjs from instruments/sphere-swap.json. Do not edit.
import type { OneOf, Id } from '../core.js';
type SpherePoint = { id: Id, name: string, group: Id, size?: number, named?: boolean, state?: 'full' | 'ring' | 'dashed' | 'hole' };
/** before the change; preventDefault() keeps it from the screen. { phase: "swap", to, by }: to is the data-value of the one that gets large. by: hand, key. The events of the two spheres go through the part: look at phase */
export type SphereSwapDetail = OneOf<
  | { phase: 'swap', to: string, by: 'hand' | 'key' }
  | { phase: 'choose', id: Id, point: SpherePoint, by: 'hand' | 'key' | 'click' }
  | { phase: 'back', id: null, point: SpherePoint, by: 'hand' | 'key' | 'click' }
  | { phase: 'group', group: Id, on: boolean, by: 'hand' }
>;
declare module '../core.js' {
  interface Parts { 'sphere-swap': { element: HTMLElement, detail: SphereSwapDetail } }
}
/** to(part, value): this one gets large, with no event. In the middle of a way the two turn round where they are */
export declare const to: (part: Element, value: string | number) => void;
/** large(part): the data-value of the one that is large, or on its way to be */
export declare const large: (part: Element) => string | number;
export {};
