// Made by ui/react.mjs from parts/work-table.json and parts/work-table.html. Do not edit.
import type {  } from '../work-table.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with data-is */
export declare const WorkTable: PartComponent<'work-table', 'div'>;
/** the part `nothing-here`, with hidden in the markup: it takes the place of the table */
export declare const WorkTableNone: PartElementComponent<'work-table', 'div'>;
/** what holds the line under the table: waiting, again and whole */
export declare const WorkTableFoot: PartElementComponent<'work-table', 'div'>;
/** optional: a native button in the foot, with hidden in the markup: it shows after a bad end */
export declare const WorkTableAgain: PartElementComponent<'work-table', 'button'>;
/** optional: a native button in the foot that shows long words whole. With none they are whole from the start */
export declare const WorkTableWhole: PartElementComponent<'work-table', 'button'>;
