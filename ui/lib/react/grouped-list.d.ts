// Made by ui/react.mjs from parts/grouped-list.json and parts/grouped-list.html. Do not edit.
import type {  } from '../grouped-list.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. data-show: how many rows of a group are in view, 5 when it says nothing */
export declare const GroupedList: PartComponent<'grouped-list', 'div'>;
/** optional, 0 or more: any element with data-value for the app. With none, the part is the one group */
export declare const GroupedListGroup: PartElementComponent<'grouped-list', 'section'>;
/** optional: the name of the group */
export declare const GroupedListHeading: PartElementComponent<'grouped-list', 'h3'>;
/** ul or ol */
export declare const GroupedListRows: PartElementComponent<'grouped-list', 'ul'>;
/** li, in the order of the app */
export declare const GroupedListRow: PartElementComponent<'grouped-list', 'li'>;
/** a button in the group. data-text="+{n} older": its words */
export declare const GroupedListMore: PartElementComponent<'grouped-list', 'button'>;
