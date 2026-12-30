// Made by ui/react.mjs from parts/month.json and parts/month.html. Do not edit.
import type {  } from '../month.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round all of it; it is the part, and it is heard as a group. aria-label says what the day is for; with none it has the name of the month */
export declare const Month: PartComponent<'month', 'div'>;
/** in it: a native input type="date" with a name, hidden and an aria-label. It has the value, min and max, and goes with the form. An id on it, or on the part, gives the focus back when the app draws the part again as it hears a day. No required on it: the browser cannot show a field that nobody sees. In a `date` there is none here, for the one of the date has the value */
export declare const MonthInput: PartElementComponent<'month', 'input'>;
/** round the next three */
export declare const MonthTop: PartElementComponent<'month', 'div'>;
/** a native button with type="button" and a name, for the month before */
export declare const MonthBefore: PartElementComponent<'month', 'button'>;
/** the library writes the month and the year in it. aria-live="polite" makes a change heard */
export declare const MonthTitle: PartElementComponent<'month', 'p'>;
/** a native button with type="button" and a name, for the next month */
export declare const MonthAfter: PartElementComponent<'month', 'button'>;
/** a table with a name. Its attributes have the words, see `takes` */
export declare const MonthDays: PartElementComponent<'month', 'table'>;
/** 7 th in the head of the table, in the order of the week of the app: the first one is the first day of the week. data-day: 1 is Monday, 7 is Sunday. The short word stands in it, the whole one in abbr */
export declare const MonthWeekday: PartElementComponent<'month', 'th'>;
/** 6 rows of 7 cells, each a td with a native button in it. The button can be empty; with its number, or hidden, the first month is seen before the script runs */
export declare const MonthDay: PartElementComponent<'month', 'button'>;
