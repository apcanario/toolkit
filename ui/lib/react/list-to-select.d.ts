// Made by ui/react.mjs from parts/list-to-select.json and parts/list-to-select.html. Do not edit.
import type {  } from '../list-to-select.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a ul with a name (aria-label, or aria-labelledby). It is the part. With an id when the app draws it again in its listener */
export declare const ListToSelect: PartComponent<'list-to-select', 'ul'>;
/** an li: one row, what one sees and presses. Its value in data-value. aria-selected="true" on the one that is chosen, aria-disabled="true" on one that cannot be. No button and no link in it */
export declare const ListToSelectItem: PartElementComponent<'list-to-select', 'li'>;
/** in it: its name, that no other row begins with */
export declare const ListToSelectName: PartElementComponent<'list-to-select', 'span'>;
/** optional: a second line in small type */
export declare const ListToSelectAbout: PartElementComponent<'list-to-select', 'span'>;
/** optional: one short thing at the end of the first line: a day, a sum */
export declare const ListToSelectEnd: PartElementComponent<'list-to-select', 'span'>;
