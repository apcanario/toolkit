// Made by ui/react.mjs from parts/pager.json and parts/pager.html. Do not edit.
import type {  } from '../pager.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, named by aria-label. data-at, and data-count when there is a last place */
export declare const Pager: PartComponent<'pager', 'div'>;
/** a button with data-step="-1" or "1", named by its words or aria-label */
export declare const PagerStep: PartElementComponent<'pager', 'button'>;
/** optional: the place in words */
export declare const PagerOutput: PartElementComponent<'pager', 'output'>;
