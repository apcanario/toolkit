// Made by ui/react.mjs from parts/two-lists.json and parts/two-lists.html. Do not edit.
import type {  } from '../two-lists.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a div with role="group" and a name (aria-label or aria-labelledby); it is the part */
export declare const TwoLists: PartComponent<'two-lists', 'div'>;
/** round the two sides and what stands between them */
export declare const TwoListsLists: PartElementComponent<'two-lists', 'div'>;
/** a div: what is there and not chosen. In it: head, search, list, none, nothing */
export declare const TwoListsFrom: PartElementComponent<'two-lists', 'div'>;
/** the same for what is chosen, in its order */
export declare const TwoListsTo: PartElementComponent<'two-lists', 'div'>;
/** round name and count */
export declare const TwoListsHead: PartElementComponent<'two-lists', 'div'>;
/** a heading: it names the list */
export declare const TwoListsName: PartElementComponent<'two-lists', 'h3'>;
/** optional: how many are ticked. data-text and data-none are its words, with {count} and {all} */
export declare const TwoListsCount: PartElementComponent<'two-lists', 'span'>;
/** optional, in each side: a native input of type search with an aria-label. data-text and data-one: what is said of how many it found */
export declare const TwoListsSearch: PartElementComponent<'two-lists', 'input'>;
/** a ul */
export declare const TwoListsList: PartElementComponent<'two-lists', 'ul'>;
/** an li with data-value, and words in it. aria-selected="true": it is ticked. aria-disabled="true": it stays in its list, and keeps its place unless others go past it */
export declare const TwoListsItem: PartElementComponent<'two-lists', 'li'>;
/** a span in the item: its name */
export declare const TwoListsWords: PartElementComponent<'two-lists', 'span'>;
/** a p with hidden: words for a list with nothing in it */
export declare const TwoListsNone: PartElementComponent<'two-lists', 'p'>;
/** optional: with search, a p with hidden: words for a search that found nothing */
export declare const TwoListsNothing: PartElementComponent<'two-lists', 'p'>;
/** round the buttons */
export declare const TwoListsWays: PartElementComponent<'two-lists', 'div'>;
/** a native button: the ticked ones go over. data-one and data-text: what is said after it, with {count} */
export declare const TwoListsAdd: PartElementComponent<'two-lists', 'button'>;
/** optional: a native button, the way back. Without it nothing goes back */
export declare const TwoListsTake: PartElementComponent<'two-lists', 'button'>;
/** optional: round up and down */
export declare const TwoListsOrder: PartElementComponent<'two-lists', 'div'>;
/** optional: a native button: the ticked ones go one place up. data-one can have {name}, {at} and {all} */
export declare const TwoListsUp: PartElementComponent<'two-lists', 'button'>;
/** optional: the same, down */
export declare const TwoListsDown: PartElementComponent<'two-lists', 'button'>;
/** a p with role="status": what was done */
export declare const TwoListsSaid: PartElementComponent<'two-lists', 'p'>;
/** optional: a native input of type hidden with a name: the values that are chosen, one on each line */
export declare const TwoListsValue: PartElementComponent<'two-lists', 'input'>;
