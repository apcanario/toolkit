// Made by ui/react.mjs from parts/edit-list.json and parts/edit-list.html. Do not edit.
import type {  } from '../edit-list.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element, named by aria-label; it is the part */
export declare const EditList: PartComponent<'edit-list', 'div'>;
/** any element, 0 or more, with data-value: its id for the app. The rows are neighbours in one parent */
export declare const EditListRow: PartElementComponent<'edit-list', 'div'>;
/** a native text field in the row, with a name of its own */
export declare const EditListName: PartElementComponent<'edit-list', 'input'>;
/** optional: a button */
export declare const EditListUp: PartElementComponent<'edit-list', 'button'>;
/** optional: a button */
export declare const EditListDown: PartElementComponent<'edit-list', 'button'>;
/** optional: a button */
export declare const EditListRemove: PartElementComponent<'edit-list', 'button'>;
/** optional: holds field and add */
export declare const EditListNew: PartElementComponent<'edit-list', 'div'>;
/** optional: a native text field for the words of a new row */
export declare const EditListField: PartElementComponent<'edit-list', 'input'>;
/** optional: a button */
export declare const EditListAdd: PartElementComponent<'edit-list', 'button'>;
