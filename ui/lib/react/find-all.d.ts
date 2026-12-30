// Made by ui/react.mjs from instruments/find-all.json and instruments/find-all.html. Do not edit.
import type { fill, seek } from '../instruments/find-all.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part */
export declare const FindAll: PartComponent<'find-all', 'div', { fill?: Parameters<typeof fill>[1], seek?: Parameters<typeof seek>[1] }>;
/** the field, input type=search */
export declare const FindAllInput: PartElementComponent<'find-all', 'input'>;
/** role=status, always there: the counts, for a screen reader alone */
export declare const FindAllCount: PartElementComponent<'find-all', 'p'>;
/** what scrolls under the field */
export declare const FindAllList: PartElementComponent<'find-all', 'div'>;
/** optional, empty: the fold with the filters */
export declare const FindAllFilters: PartElementComponent<'find-all', 'div'>;
/** empty: what can be typed, how far the data is, what did not load, nothing */
export declare const FindAllSay: PartElementComponent<'find-all', 'div'>;
/** empty: the library writes the groups in it */
export declare const FindAllGroups: PartElementComponent<'find-all', 'div'>;
/** the button for more rows */
export declare const FindAllMore: PartElementComponent<'find-all', 'button'>;
/** empty: more rows did not come */
export declare const FindAllTrouble: PartElementComponent<'find-all', 'p'>;
