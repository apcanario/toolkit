// Made by ui/react.mjs from parts/field.json and parts/field.html. Do not edit.
import type {  } from '../field.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const Field: PartComponent<'field', 'div'>;
/** input or textarea */
export declare const FieldInput: PartElementComponent<'field', 'input'>;
/** a label */
export declare const FieldLabel: PartElementComponent<'field', 'label'>;
/** optional: words that are always there */
export declare const FieldHint: PartElementComponent<'field', 'p'>;
/** optional: the app's words, hidden while the value is valid */
export declare const FieldError: PartElementComponent<'field', 'p'>;
