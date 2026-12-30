// Made by ui/react.mjs from parts/date-range.json and parts/date-range.html. Do not edit.
import type {  } from '../date-range.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round all of it; it is the part, and it is heard as a group */
export declare const DateRange: PartComponent<'date-range', 'div'>;
/** optional when the part has aria-label: what the days are for */
export declare const DateRangeName: PartElementComponent<'date-range', 'p'>;
/** the part `field` with a native input type="date": its label, its hint and its error, with all of its contract */
export declare const DateRangeFrom: PartElementComponent<'date-range', 'div'>;
/** the same for the last day. Its error stands for a last day that is before the first one too, so its words say both */
export declare const DateRangeTo: PartElementComponent<'date-range', 'div'>;
/** optional: a native button with type="button" and a name. The library ties it to the box. With no opener the two fields are typed, and the last day is still looked at */
export declare const DateRangeOpener: PartElementComponent<'date-range', 'button'>;
/** a native popover (the attribute popover) in the part, with aria-label */
export declare const DateRangeBox: PartElementComponent<'date-range', 'div'>;
/** in the box: a native button with a name, for the month before */
export declare const DateRangeBefore: PartElementComponent<'date-range', 'button'>;
/** in the box: the library writes the month and the year in it. aria-live="polite" makes a change heard */
export declare const DateRangeMonth: PartElementComponent<'date-range', 'p'>;
/** in the box: a native button with a name, for the next month */
export declare const DateRangeAfter: PartElementComponent<'date-range', 'button'>;
/** in the box: a table with a name. Its attributes have the words, see `takes` */
export declare const DateRangeDays: PartElementComponent<'date-range', 'table'>;
/** 7 th in the head of the table, in the order of the week of the app: the first one is the first day of the week. data-day: 1 is Monday, 7 is Sunday. The short word stands in it, the whole one in abbr */
export declare const DateRangeWeekday: PartElementComponent<'date-range', 'th'>;
/** 6 rows of 7 cells, each a td with an empty native button in it */
export declare const DateRangeDay: PartElementComponent<'date-range', 'button'>;
/** optional: round the two lines below; it is heard as they change */
export declare const DateRangeSaid: PartElementComponent<'date-range', 'div'>;
/** in it: what to do first, "Pick the first day" */
export declare const DateRangePickFrom: PartElementComponent<'date-range', 'p'>;
/** in it: what to do next, "Pick the last day", with hidden */
export declare const DateRangePickTo: PartElementComponent<'date-range', 'p'>;
