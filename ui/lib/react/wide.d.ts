// Made by ui/react.mjs from parts/wide.json and parts/wide.html. Do not edit.
import type {  } from '../wide.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. Give it a name (aria-label): then it is a stop for the keyboard when there is more */
export declare const Wide: PartComponent<'wide', 'div'>;
/** optional: the element right after it, with words that say that it scrolls */
export declare const WideCue: PartElementComponent<'wide', 'p'>;
/** optional: what is wider, when it has an empty margin */
export declare const WideDrawing: PartElementComponent<'wide', 'ol'>;
