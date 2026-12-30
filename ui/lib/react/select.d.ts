// Made by ui/react.mjs from parts/select.json and parts/select.html. Do not edit.
import type {  } from '../select.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const Select: PartComponent<'select', 'div'>;
/** a native select, with its options in it */
export declare const SelectInput: PartElementComponent<'select', 'select'>;
/** a label */
export declare const SelectLabel: PartElementComponent<'select', 'label'>;
/** optional: words that are always there */
export declare const SelectHint: PartElementComponent<'select', 'p'>;
/** optional: the app's words, hidden while the value is valid */
export declare const SelectError: PartElementComponent<'select', 'p'>;
