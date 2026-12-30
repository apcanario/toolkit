// Made by ui/react.mjs from instruments/meter.json and instruments/meter.html. Do not edit.
import type { level } from '../instruments/meter.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part. data-still: less motion */
export declare const Meter: PartComponent<'meter', 'div', { level?: Parameters<typeof level>[1] }>;
/** the whole column: one sees what is under the level */
export declare const MeterLevel: PartElementComponent<'meter', 'i'>;
/** a line at the highest level of the last second */
export declare const MeterPeak: PartElementComponent<'meter', 'i'>;
