// Made by ui/react.mjs from parts/date.json and parts/date.html. Do not edit.
import type {  } from '../date.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in the field, round the input, the button and the box; it is the part */
export declare const Date: PartComponent<'date', 'div'>;
/** in it: a native input with type="date". min, max and required as in any such input */
export declare const DateInput: PartElementComponent<'date', 'input'>;
/** optional: a native button with type="button" and a name. The library ties it to the box. With none the date is typed, and a day that is not free is still held back */
export declare const DateOpener: PartElementComponent<'date', 'button'>;
/** a native popover (the attribute popover) in the part, with aria-label */
export declare const DateBox: PartElementComponent<'date', 'div'>;
