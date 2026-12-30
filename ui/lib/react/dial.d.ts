// Made by ui/react.mjs from instruments/dial.json and instruments/dial.html. Do not edit.
import type {  } from '../instruments/dial.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. data-form: none is the dial, "number", "fader". data-text: "{value} %", the words. data-way: px from one end to the other, when 220 (a number 400, a fader its track) is not right; "surface": the height of the surface, for a fader with no thumb. data-plain: the bare drag of groovebox: the first px counts, no fine drag, and a tap never changes a value, for a control that is played on a stage. data-last: a second finger on the same one takes it. data-hue: 1 to 6, for a look that has a colour for each voice */
export declare const Dial: PartComponent<'dial', 'div'>;
/** what a finger holds */
export declare const DialSurface: PartElementComponent<'dial', 'div'>;
/** in the surface: type=range, or type=number for the form "number"; min, max, step. The attribute value is the standard value */
export declare const DialInput: PartElementComponent<'dial', 'input'>;
/** the name, when the input has no aria-label */
export declare const DialLabel: PartElementComponent<'dial', 'span'>;
/** optional: an output with the value in words. The app writes it, or data-text does */
export declare const DialValue: PartElementComponent<'dial', 'output'>;
/** optional, for a number: it is said with the name */
export declare const DialUnit: PartElementComponent<'dial', 'span'>;
