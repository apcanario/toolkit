// Made by ui/react.mjs from parts/tag-field.json and parts/tag-field.html. Do not edit.
import type {  } from '../tag-field.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in it, round the tags, the input and the button of the list; it is the part */
export declare const TagField: PartComponent<'tag-field', 'div'>;
/** in it: a ul with a name (aria-label). It is hidden while nothing is picked */
export declare const TagFieldTags: PartElementComponent<'tag-field', 'ul'>;
/** the input of the multiselect, after the tags */
export declare const TagFieldInput: PartElementComponent<'tag-field', 'input'>;
/** optional: the button of the multiselect that shows the list */
export declare const TagFieldOpen: PartElementComponent<'tag-field', 'button'>;
/** optional: the count of the multiselect: here it is for the ear alone */
export declare const TagFieldCount: PartElementComponent<'tag-field', 'span'>;
/** optional: an empty p. The library writes in it what is gone, and a screen reader says it; nobody sees it */
export declare const TagFieldTold: PartElementComponent<'tag-field', 'p'>;
