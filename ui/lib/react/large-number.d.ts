// Made by ui/react.mjs from parts/large-number.json and parts/large-number.html. Do not edit.
import type {  } from '../large-number.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element, as a div; it is the part. One that leads to its list is a native a, all of it */
export declare const LargeNumber: PartComponent<'large-number', 'div'>;
/** optional: a ul with role="list" and a name (aria-label), for some of them beside each other. In it one place for each */
export declare const LargeNumberGroup: PartElementComponent<'large-number', 'ul'>;
/** optional, in group: a li with one part in it and nothing else */
export declare const LargeNumberPlace: PartElementComponent<'large-number', 'li'>;
/** what the number is of, in words. It stands before the number, for it is heard first */
export declare const LargeNumberName: PartElementComponent<'large-number', 'p'>;
/** the number, or words when there is none. data-none: there is no number, and it says so */
export declare const LargeNumberValue: PartElementComponent<'large-number', 'p'>;
/** optional, in value: what stands before or after the digits: €, days, kg */
export declare const LargeNumberUnit: PartElementComponent<'large-number', 'span'>;
/** optional: words that say how much it changed, and against what. data-way: the sign beside them. data-bad: the way it goes is not good */
export declare const LargeNumberTrend: PartElementComponent<'large-number', 'p'>;
