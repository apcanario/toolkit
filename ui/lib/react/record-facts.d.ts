// Made by ui/react.mjs from parts/record-facts.json and parts/record-facts.html. Do not edit.
import type {  } from '../record-facts.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. A section with aria-labelledby, or a div */
export declare const RecordFacts: PartComponent<'record-facts', 'section'>;
/** optional: holds title and act */
export declare const RecordFactsHead: PartElementComponent<'record-facts', 'div'>;
/** optional: a native heading of the level that the place has */
export declare const RecordFactsTitle: PartElementComponent<'record-facts', 'h3'>;
/** optional: one native button or link, for what a person does with the record */
export declare const RecordFactsAct: PartElementComponent<'record-facts', 'button'>;
/** a native dl */
export declare const RecordFactsFacts: PartElementComponent<'record-facts', 'dl'>;
/** a div in it, one for each fact. data-wide: it takes the whole width, for a long value */
export declare const RecordFactsFact: PartElementComponent<'record-facts', 'div'>;
/** a native dt */
export declare const RecordFactsName: PartElementComponent<'record-facts', 'dt'>;
/** a native dd: words, a number, a time, a link. data-none: there is no value, and it says so in words */
export declare const RecordFactsValue: PartElementComponent<'record-facts', 'dd'>;
