// Made by ui/react.mjs from parts/copy.json and parts/copy.html. Do not edit.
import type {  } from '../copy.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round the two; it is the part */
export declare const Copy: PartComponent<'copy', 'div'>;
/** what is copied: its text, or the value of a field */
export declare const CopyText: PartElementComponent<'copy', 'pre'>;
/** a button with words, a sign beside them if you like */
export declare const CopyButton: PartElementComponent<'copy', 'button'>;
/** optional: an empty element with role="status". A screen reader hears from it what the button says */
export declare const CopySaid: PartElementComponent<'copy', 'span'>;
