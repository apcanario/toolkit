// Made by ui/react.mjs from instruments/filter-rail.json and instruments/filter-rail.html. Do not edit.
import type { fill } from '../instruments/filter-rail.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const FilterRail: PartComponent<'filter-rail', 'div', { fill?: Parameters<typeof fill>[1] }>;
/** the button that opens the list */
export declare const FilterRailRail: PartElementComponent<'filter-rail', 'button'>;
/** in rail, empty: the library writes a mark for each group */
export declare const FilterRailMarks: PartElementComponent<'filter-rail', 'span'>;
/** in rail: how many are on, with a text in it */
export declare const FilterRailCount: PartElementComponent<'filter-rail', 'span'>;
/** the popover, empty, with an aria-label: the library writes the sections */
export declare const FilterRailList: PartElementComponent<'filter-rail', 'div'>;
/** optional: script type=application/json with { sections, set, words }, for small data */
export declare const FilterRailData: PartElementComponent<'filter-rail', 'script'>;
