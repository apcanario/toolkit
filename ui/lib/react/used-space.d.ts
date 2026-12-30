// Made by ui/react.mjs from parts/used-space.json and parts/used-space.html. Do not edit.
import type {  } from '../used-space.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const UsedSpace: PartComponent<'used-space', 'div'>;
/** what is full or empty: a label, or any other element */
export declare const UsedSpaceLabel: PartElementComponent<'used-space', 'label'>;
/** always: how much, in the app's words: "8 of 10 GB". With no number: "Not counted yet" */
export declare const UsedSpaceValue: PartElementComponent<'used-space', 'span'>;
/** a native meter with min="0", max and value, and with high: from there on it is nearly full. With no value nobody knows yet how much it is */
export declare const UsedSpaceBar: PartElementComponent<'used-space', 'meter'>;
/** optional: a p that holds the three lines below. A screen reader hears when one of them comes */
export declare const UsedSpaceSaid: PartElementComponent<'used-space', 'p'>;
/** in said: words for nearly full, with hidden in the markup */
export declare const UsedSpaceNear: PartElementComponent<'used-space', 'span'>;
/** in said: words for full, and what does not work now, with hidden */
export declare const UsedSpaceFull: PartElementComponent<'used-space', 'span'>;
/** in said: words for more than there is room for, with hidden */
export declare const UsedSpaceOver: PartElementComponent<'used-space', 'span'>;
/** optional: a native a or button that leads to what makes room */
export declare const UsedSpaceOffer: PartElementComponent<'used-space', 'a'>;
