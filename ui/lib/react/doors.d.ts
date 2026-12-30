// Made by ui/react.mjs from parts/doors.json and parts/doors.html. Do not edit.
import type {  } from '../doors.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. It needs a width: it does not take that of its words */
export declare const Doors: PartComponent<'doors', 'div'>;
/** two to about seven, children of it. With hidden it is not there */
export declare const DoorsDoor: PartElementComponent<'doors', 'section'>;
/** a heading of the level that fits the page (h2 to h6), the first child of a door */
export declare const DoorsHead: PartElementComponent<'doors', 'h3'>;
/** a native button in it, with one to three words. aria-expanded="true" on the one that is open at the start */
export declare const DoorsName: PartElementComponent<'doors', 'button'>;
/** the second child of a door: anything */
export declare const DoorsBody: PartElementComponent<'doors', 'div'>;
