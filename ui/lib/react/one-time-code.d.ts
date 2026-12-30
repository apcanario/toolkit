// Made by ui/react.mjs from parts/one-time-code.json and parts/one-time-code.html. Do not edit.
import type {  } from '../one-time-code.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in the field, round the input and its cells; it is the part. Optional: data-takes="letters" for a code of letters and digits */
export declare const OneTimeCode: PartComponent<'one-time-code', 'div'>;
/** in it, first: one native input with type="text" and a name. It lies unseen over the cells, and a screen reader hears it alone */
export declare const OneTimeCodeInput: PartElementComponent<'one-time-code', 'input'>;
/** after the input: a span with aria-hidden="true" */
export declare const OneTimeCodeCells: PartElementComponent<'one-time-code', 'span'>;
/** in it: an empty span for each character of the code. How many there are is how long the code is. An app that changes that number later writes maxlength and pattern too */
export declare const OneTimeCodeCell: PartElementComponent<'one-time-code', 'span'>;
