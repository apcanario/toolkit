// Made by ui/react.mjs from parts/huge-table.json and parts/huge-table.html. Do not edit.
import type {  } from '../huge-table.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with data-total. Round one `work-table`, or round `pick-rows` with one in it, and `own-columns` can stand round it */
export declare const HugeTable: PartComponent<'huge-table', 'div'>;
/** optional, in the foot: which rows one sees, as "401 to 420 of 10,000" */
export declare const HugeTablePlace: PartElementComponent<'huge-table', 'p'>;
