// Made by ui/react.mjs from parts/pick-rows.json and parts/pick-rows.html. Do not edit.
import type {  } from '../pick-rows.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with data-total */
export declare const PickRows: PartComponent<'pick-rows', 'div'>;
/** in work-table: the part `nothing-here` */
export declare const PickRowsNone: PartElementComponent<'pick-rows', 'div'>;
/** a native textarea with hidden and autocomplete="off": what is ticked, one value on each line. With a name it goes out with the form */
export declare const PickRowsValue: PartElementComponent<'pick-rows', 'textarea'>;
/** optional, and with none the whole list is not on offer: a native checkbox with hidden: on when all of the list is ticked. Then the lines of value are those that are not. With a name it goes out with the form */
export declare const PickRowsEntire: PartElementComponent<'pick-rows', 'input'>;
/** the part `act-on-many`, after the table */
export declare const PickRowsActs: PartElementComponent<'pick-rows', 'div'>;
