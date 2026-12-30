// Made by ui/react.mjs from parts/own-columns.json and parts/own-columns.html. Do not edit.
import type {  } from '../own-columns.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, round one `work-table`. Round `pick-rows`, `open-rows` or `cells-to-edit` when the table has one of them */
export declare const OwnColumns: PartComponent<'own-columns', 'div'>;
/** optional: what holds the button. The button can stand anywhere in the part, or in a `table-bar` round the table */
export declare const OwnColumnsTop: PartElementComponent<'own-columns', 'div'>;
/** a native button with popovertarget: it opens the box */
export declare const OwnColumnsOpen: PartElementComponent<'own-columns', 'button'>;
/** the part `popover`, in this part and beside the table; its place, its Escape and the way back of the focus are of that part */
export declare const OwnColumnsBox: PartElementComponent<'own-columns', 'div'>;
/** in the box: a list with one line for each column */
export declare const OwnColumnsList: PartElementComponent<'own-columns', 'ul'>;
/** optional, in the box: one line that says where the column is now. It is heard too */
export declare const OwnColumnsSaid: PartElementComponent<'own-columns', 'p'>;
/** optional, in the box: a native button that brings the columns back as the markup had them */
export declare const OwnColumnsReset: PartElementComponent<'own-columns', 'button'>;
