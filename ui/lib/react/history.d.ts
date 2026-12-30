// Made by ui/react.mjs from parts/history.json and parts/history.html. Do not edit.
import type {  } from '../history.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element, with a name (aria-labelledby or aria-label); it is the part */
export declare const History: PartComponent<'history', 'section'>;
/** optional: a native heading of the level that the place has */
export declare const HistoryTitle: PartElementComponent<'history', 'h3'>;
/** optional: a native heading, one level below, over the events of that day */
export declare const HistoryDay: PartElementComponent<'history', 'h4'>;
/** a native ol, one for each day, or one for all. In the order of the app */
export declare const HistoryEvents: PartElementComponent<'history', 'ol'>;
/** a li in it. data-kind: how a person should take it */
export declare const HistoryEvent: PartElementComponent<'history', 'li'>;
/** a native time with datetime: the hour under a day, or the day where there are no days */
export declare const HistoryWhen: PartElementComponent<'history', 'time'>;
/** what holds the words */
export declare const HistoryWhat: PartElementComponent<'history', 'div'>;
/** one sentence: who did what */
export declare const HistoryLine: PartElementComponent<'history', 'p'>;
/** optional, in line: who did it */
export declare const HistoryWho: PartElementComponent<'history', 'b'>;
/** optional: one or two sentences more, or what it was before and what it is now */
export declare const HistoryNote: PartElementComponent<'history', 'p'>;
/** optional: a native button with data-part="button", under all events, for the ones that are not in the page yet */
export declare const HistoryMore: PartElementComponent<'history', 'button'>;
/** optional: what holds the two lines below: a screen reader hears when one of them comes */
export declare const HistorySaid: PartElementComponent<'history', 'p'>;
/** optional: in said, words for a wait, with hidden: "The earlier ones are on their way" */
export declare const HistoryStart: PartElementComponent<'history', 'span'>;
/** optional: in said, words for a bad end and what one can do, with hidden */
export declare const HistoryFailed: PartElementComponent<'history', 'span'>;
