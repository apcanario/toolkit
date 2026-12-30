// Made by ui/react.mjs from parts/table-bar.json and parts/table-bar.html. Do not edit.
import type {  } from '../table-bar.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with a name (aria-label) that says of what */
export declare const TableBar: PartComponent<'table-bar', 'div'>;
/** the first line: the search, the tools, instead. It can lack each of them */
export declare const TableBarUpper: PartElementComponent<'table-bar', 'div'>;
/** optional: any element with a name (aria-label) and with hidden in the markup: what can be done with the ticked rows, no higher than the search and the tools, or the table moves. With no hidden it stands in the place of the search and the tools */
export declare const TableBarInstead: PartElementComponent<'table-bar', 'div'>;
/** the second line, always there: count, tags, all-off */
export declare const TableBarLower: PartElementComponent<'table-bar', 'div'>;
/** how many rows there are, in words: the app writes it */
export declare const TableBarCount: PartElementComponent<'table-bar', 'p'>;
/** optional: a ul with a name (aria-label), for one part `tag` for each filter that is on, with a data-value */
export declare const TableBarTags: PartElementComponent<'table-bar', 'ul'>;
/** optional: a native button that takes away each filter that can go. It shows from two of them on */
export declare const TableBarAllOff: PartElementComponent<'table-bar', 'button'>;
