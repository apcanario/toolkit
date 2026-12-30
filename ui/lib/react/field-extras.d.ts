// Made by ui/react.mjs from parts/field-extras.json and parts/field-extras.html. Do not edit.
import type {  } from '../field-extras.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in the field, round the input and what stands beside it; it is the part */
export declare const FieldExtras: PartComponent<'field-extras', 'div'>;
/** in it: the native input of the field */
export declare const FieldExtrasInput: PartElementComponent<'field-extras', 'input'>;
/** optional: a unit or a picture that is always there, before the input: € */
export declare const FieldExtrasBefore: PartElementComponent<'field-extras', 'span'>;
/** optional: the same after it: kg */
export declare const FieldExtrasAfter: PartElementComponent<'field-extras', 'span'>;
/** optional, for type="password": a native button with a name and aria-pressed="false" */
export declare const FieldExtrasShow: PartElementComponent<'field-extras', 'button'>;
