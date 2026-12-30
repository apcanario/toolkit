// Made by ui/react.mjs from parts/time-field.json and parts/time-field.html. Do not edit.
import type {  } from '../time-field.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in the field, round the input, the button and the box; it is the part */
export declare const TimeField: PartComponent<'time-field', 'div'>;
/** in it: a native input with type="time". min, max, step and required as in any such input; a step under 60 asks for seconds too. The browser counts the steps from min, or with no min from the first value */
export declare const TimeFieldInput: PartElementComponent<'time-field', 'input'>;
/** a native button with type="button" and a name. The library ties it to the box */
export declare const TimeFieldOpener: PartElementComponent<'time-field', 'button'>;
/** a native popover (the attribute popover) in the part */
export declare const TimeFieldBox: PartElementComponent<'time-field', 'div'>;
/** in the box: what holds the times. It takes the name of the label, or its own aria-label */
export declare const TimeFieldList: PartElementComponent<'time-field', 'div'>;
/** in the list: a native button with type="button", one for each time that the app offers, from early to late. Its value is the time as "14:30". With no words the library writes them in the language of the browser: "14:30" or "2:30 PM". aria-disabled="true" on one that is taken */
export declare const TimeFieldOption: PartElementComponent<'time-field', 'button'>;
