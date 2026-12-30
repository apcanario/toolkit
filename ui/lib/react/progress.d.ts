// Made by ui/react.mjs from parts/progress.json and parts/progress.html. Do not edit.
import type {  } from '../progress.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with data-is */
export declare const Progress: PartComponent<'progress', 'div'>;
/** what it is about: a label, or any other element */
export declare const ProgressLabel: PartElementComponent<'progress', 'label'>;
/** optional: how far it is, in the app's words: "3 of 12". It stands outside `said` */
export declare const ProgressValue: PartElementComponent<'progress', 'span'>;
/** a native progress with max and value. With no value nobody knows yet how much there is */
export declare const ProgressBar: PartElementComponent<'progress', 'progress'>;
/** what holds the three lines below: a screen reader hears when one of them comes. In the page before the job begins */
export declare const ProgressSaid: PartElementComponent<'progress', 'p'>;
/** words for the start: "Sending 12 files". They stay the same until the end */
export declare const ProgressStart: PartElementComponent<'progress', 'span'>;
/** words for a good end, with hidden in the markup */
export declare const ProgressDone: PartElementComponent<'progress', 'span'>;
/** words for a bad end and what is so now, with hidden in the markup */
export declare const ProgressFailed: PartElementComponent<'progress', 'span'>;
