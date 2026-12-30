// Made by ui/react.mjs from parts/multiselect.json and parts/multiselect.html. Do not edit.
import type {  } from '../multiselect.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with an input, its list, and the values that go out */
export declare const Multiselect: PartComponent<'multiselect', 'div'>;
/** a native text input with an id, and with no name: what is typed looks for answers and is no value. required: one or more must be picked */
export declare const MultiselectInput: PartElementComponent<'multiselect', 'input'>;
/** a label */
export declare const MultiselectLabel: PartElementComponent<'multiselect', 'label'>;
/** optional: how many are picked, in or beside the field, with hidden in the markup when nothing is picked at the start. The library writes the number when the part has data-text; else the app writes the words */
export declare const MultiselectCount: PartElementComponent<'multiselect', 'span'>;
/** optional: a native button with a name (aria-label) that shows the list, for a mouse and a finger */
export declare const MultiselectOpen: PartElementComponent<'multiselect', 'button'>;
/** a textarea with a name and with hidden: one value on each line, in the order in which they were picked. A reset brings its first text back. With autocomplete="off", or the browser fills it in on the way back. A value at the start needs its answer in the list, or it is taken away: nobody would see what goes out */
export declare const MultiselectValue: PartElementComponent<'multiselect', 'textarea'>;
/** optional: empty and with hidden, or what is picked at the start. The library writes the words of what is picked, with a point between them, for names can have a comma: "Ink, black · Ink, blue" */
export declare const MultiselectNames: PartElementComponent<'multiselect', 'p'>;
/** optional: words that are always there */
export declare const MultiselectHint: PartElementComponent<'multiselect', 'p'>;
/** optional: the app's words, hidden while the field is valid: pick from the list */
export declare const MultiselectError: PartElementComponent<'multiselect', 'p'>;
/** a native popover, with popover="manual": the list and what stands under it */
export declare const MultiselectBox: PartElementComponent<'multiselect', 'div'>;
/** a ul in it */
export declare const MultiselectList: PartElementComponent<'multiselect', 'ul'>;
/** optional: one answer, 0 to about 500, with data-value, which is not empty and has no line break; with none its value is its words. aria-disabled="true": it is there and cannot be picked or taken away */
export declare const MultiselectOption: PartElementComponent<'multiselect', 'li'>;
/** what holds the two lines below: a screen reader hears when one of them comes */
export declare const MultiselectSaid: PartElementComponent<'multiselect', 'div'>;
/** optional, needed with data-asks: words for the time until the answers are there, with hidden in the markup */
export declare const MultiselectWait: PartElementComponent<'multiselect', 'p'>;
/** words for a list with no answer, with hidden in the markup */
export declare const MultiselectNone: PartElementComponent<'multiselect', 'p'>;
/** optional: what holds the two buttons below */
export declare const MultiselectActs: PartElementComponent<'multiselect', 'div'>;
/** optional: a native button in the box: picks each answer that is in view in the list now, beside what is picked already */
export declare const MultiselectAll: PartElementComponent<'multiselect', 'button'>;
/** optional: a native button in the box: picks none, but for those that are off */
export declare const MultiselectClear: PartElementComponent<'multiselect', 'button'>;
