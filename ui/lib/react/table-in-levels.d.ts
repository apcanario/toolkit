// Made by ui/react.mjs from parts/table-in-levels.json and parts/table-in-levels.html. Do not edit.
import type {  } from '../table-in-levels.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. With an id when the app draws it again in its listener */
export declare const TableInLevels: PartComponent<'table-in-levels', 'div'>;
/** round the table: it scrolls, and not the page */
export declare const TableInLevelsBox: PartElementComponent<'table-in-levels', 'div'>;
/** a native table with a caption, a thead and one tbody or more */
export declare const TableInLevelsGrid: PartElementComponent<'table-in-levels', 'table'>;
/** each tr of the tbody, in the order of the page: what is in a row comes right after it. aria-level says how deep it is, from "1". aria-expanded="true" when it is open, "false" when it is closed and its rows come later. A value of its own in data-value */
export declare const TableInLevelsRow: PartElementComponent<'table-in-levels', 'tr'>;
/** the first cell of a row, a th scope="row": its name, and the room before it for the arrow. A field in it does its own work, and stays a stop of the Tab key */
export declare const TableInLevelsName: PartElementComponent<'table-in-levels', 'th'>;
/** optional, in the first cell of a row whose rows come later: the words for that, with hidden */
export declare const TableInLevelsWaits: PartElementComponent<'table-in-levels', 'span'>;
/** optional, beside waits: the words when they did not come, with hidden */
export declare const TableInLevelsFault: PartElementComponent<'table-in-levels', 'span'>;
/** optional: an empty p with role="status". A screen reader hears there that rows are on their way, that they did not come, and with data-done that they are there */
export declare const TableInLevelsSaid: PartElementComponent<'table-in-levels', 'p'>;
