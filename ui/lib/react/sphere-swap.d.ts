// Made by ui/react.mjs from instruments/sphere-swap.json and instruments/sphere-swap.html. Do not edit.
import type { to } from '../instruments/sphere-swap.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, and holds two spheres. data-at: the data-value of the one that is large at the start. data-text="Go to {name}": what the button says */
export declare const SphereSwap: PartComponent<'sphere-swap', 'div', { to?: Parameters<typeof to>[1] }>;
/** the button over the small ball */
export declare const SphereSwapSwap: PartElementComponent<'sphere-swap', 'button'>;
/** in the button: the name of the other world, seen under the small ball */
export declare const SphereSwapTo: PartElementComponent<'sphere-swap', 'span'>;
/** an element with role="status": it says which one is large, when it is there */
export declare const SphereSwapSaid: PartElementComponent<'sphere-swap', 'p'>;
