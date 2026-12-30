// Made by ui/react.mjs from parts/number-field.json and parts/number-field.html. Do not edit.
import type {  } from '../number-field.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in the field, round the input and its two buttons; it is the part */
export declare const NumberField: PartComponent<'number-field', 'div'>;
/** in it: a native input with type="number". min, max and step as in any such input. Optional: data-by, how far one press goes, when that is more than one step: some whole steps, or any number with step="any" */
export declare const NumberFieldInput: PartElementComponent<'number-field', 'input'>;
/** a native button with type="button", tabindex="-1" and a name that says what gets less */
export declare const NumberFieldLess: PartElementComponent<'number-field', 'button'>;
/** the same for more */
export declare const NumberFieldMore: PartElementComponent<'number-field', 'button'>;
