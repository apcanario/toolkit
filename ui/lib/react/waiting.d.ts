// Made by ui/react.mjs from parts/waiting.json and parts/waiting.html. Do not edit.
import type {  } from '../waiting.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with data-is. In the page before the wait begins, and beside what loads, not in it */
export declare const Waiting: PartComponent<'waiting', 'div'>;
/** an empty element with aria-hidden="true" and hidden in the markup: what a look draws */
export declare const WaitingSign: PartElementComponent<'waiting', 'span'>;
/** what holds the three lines below: a screen reader hears when one of them comes */
export declare const WaitingSaid: PartElementComponent<'waiting', 'p'>;
/** words for the wait, with hidden in the markup: "The invoices are on their way" */
export declare const WaitingStart: PartElementComponent<'waiting', 'span'>;
/** words for a good end, with hidden in the markup: "12 invoices are there". They are heard and not seen */
export declare const WaitingDone: PartElementComponent<'waiting', 'span'>;
/** words for a bad end and what one can do, with hidden in the markup. They are seen too */
export declare const WaitingFailed: PartElementComponent<'waiting', 'span'>;
