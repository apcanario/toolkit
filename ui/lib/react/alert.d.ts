// Made by ui/react.mjs from parts/alert.json and parts/alert.html. Do not edit.
import type {  } from '../alert.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with data-kind */
export declare const Alert: PartComponent<'alert', 'div'>;
/** what happened, in two to four words: it says the kind with no colour and no sign */
export declare const AlertTitle: PartElementComponent<'alert', 'p'>;
/** optional: what a person can do now */
export declare const AlertText: PartElementComponent<'alert', 'p'>;
/** optional: what holds them */
export declare const AlertGroup: PartElementComponent<'alert', 'div'>;
