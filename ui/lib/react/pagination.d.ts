// Made by ui/react.mjs from parts/pagination.json and parts/pagination.html. Do not edit.
import type {  } from '../pagination.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native nav with a name (aria-label). It is the part: data-at, from 1, and data-count, how many pages there are. With no data-count nobody knows how many */
export declare const Pagination: PartComponent<'pagination', 'nav'>;
/** a native button with data-step="-1" or "1" and a name, 2, side by side before the numbers */
export declare const PaginationStep: PartElementComponent<'pagination', 'button'>;
/** optional: the row of the numbers. data-text="Page {at}" is the name of each */
export declare const PaginationPages: PartElementComponent<'pagination', 'div'>;
/** a native button in it, 7, with no words: the library writes the number. Another odd number from 5 on works too */
export declare const PaginationPage: PartElementComponent<'pagination', 'button'>;
/** a span in it with aria-hidden="true", 2: after the first page and before the last one. It stands for the pages that are left out */
export declare const PaginationGap: PartElementComponent<'pagination', 'span'>;
/** optional: a group for a page that is far, with a label, the input and the take button */
export declare const PaginationGo: PartElementComponent<'pagination', 'div'>;
/** in the go group: a native label of the input */
export declare const PaginationLabel: PartElementComponent<'pagination', 'label'>;
/** in the go group: a native input[type=number] */
export declare const PaginationInput: PartElementComponent<'pagination', 'input'>;
/** in the go group: a native button. A phone has no Enter for numbers */
export declare const PaginationTake: PartElementComponent<'pagination', 'button'>;
/** optional: a label with words and the size */
export declare const PaginationRows: PartElementComponent<'pagination', 'label'>;
/** in the rows: a native select. Each value is a number of rows on a page */
export declare const PaginationSize: PartElementComponent<'pagination', 'select'>;
/** optional: a native output with the place in words, as "121 to 140 of 7,990". The app writes it, or data-text="{at} of {count}" on the part */
export declare const PaginationOutput: PartElementComponent<'pagination', 'output'>;
