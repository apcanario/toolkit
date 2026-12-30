// Made by ui/react.mjs from parts/row.json and parts/row.html. Do not edit.
import type {  } from '../row.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** li; it is the part. One that acts has one a or button in it */
export declare const Row: PartComponent<'row', 'li'>;
/** ul or ol */
export declare const RowList: PartElementComponent<'row', 'ul'>;
/** the words */
export declare const RowName: PartElementComponent<'row', 'span'>;
/** optional: a time or a count */
export declare const RowMeta: PartElementComponent<'row', 'span'>;
/** optional, in the place of meta: what a setting is now. It stands in the button of the row, after the name, so both are its name. The app writes the new one */
export declare const RowValue: PartElementComponent<'row', 'span'>;
