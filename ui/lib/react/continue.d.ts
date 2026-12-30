// Made by ui/react.mjs from parts/continue.json and parts/continue.html. Do not edit.
import type {  } from '../continue.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round the links; it is the part */
export declare const Continue: PartComponent<'continue', 'div'>;
/** an a: back to the last page */
export declare const ContinueLink: PartElementComponent<'continue', 'a'>;
/** optional: in a link, "Continue" or "Begin" */
export declare const ContinueSay: PartElementComponent<'continue', 'span'>;
/** optional: in the link, the name of that page */
export declare const ContinueWords: PartElementComponent<'continue', 'b'>;
/** optional: an a to begin, seen only when there is no last page */
export declare const ContinueStart: PartElementComponent<'continue', 'a'>;
/** optional: in the way to begin, the name of the first page */
export declare const ContinueFirst: PartElementComponent<'continue', 'b'>;
