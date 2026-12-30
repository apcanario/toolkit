// Made by ui/react.mjs from instruments/line-in-place.json and instruments/line-in-place.html. Do not edit.
import type { fill } from '../instruments/line-in-place.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a section with an aria-label; it is the part */
export declare const LineInPlace: PartComponent<'line-in-place', 'section', { fill?: Parameters<typeof fill>[1] }>;
/** what scrolls when the part stands in a box with a height */
export declare const LineInPlaceScroll: PartElementComponent<'line-in-place', 'div'>;
/** empty: the library writes the lines in it */
export declare const LineInPlaceLines: PartElementComponent<'line-in-place', 'div'>;
/** role=status: how many came */
export declare const LineInPlaceTold: PartElementComponent<'line-in-place', 'p'>;
/** empty: more did not come, for the eye */
export declare const LineInPlaceTrouble: PartElementComponent<'line-in-place', 'p'>;
/** the button for more, with the words of the app */
export declare const LineInPlaceMore: PartElementComponent<'line-in-place', 'button'>;
