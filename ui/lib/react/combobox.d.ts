// Made by ui/react.mjs from parts/combobox.json and parts/combobox.html. Do not edit.
import type {  } from '../combobox.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with an input, its list, and the value that goes out */
export declare const Combobox: PartComponent<'combobox', 'div'>;
/** a native text input with an id, and with no name: its words are for the eye. required: something must be picked */
export declare const ComboboxInput: PartElementComponent<'combobox', 'input'>;
/** a label */
export declare const ComboboxLabel: PartElementComponent<'combobox', 'label'>;
/** optional: a native button with a name (aria-label) that shows the list, for a mouse and a finger */
export declare const ComboboxOpen: PartElementComponent<'combobox', 'button'>;
/** an input with a name and with hidden: the value of what is picked, and this goes out with the form. A text input and not type="hidden", for a reset brings back its first value. With autocomplete="off", or the browser fills it in on the way back. A value at the start comes with its words, or with its answer in the list: with neither it is taken away */
export declare const ComboboxValue: PartElementComponent<'combobox', 'input'>;
/** optional: words that are always there */
export declare const ComboboxHint: PartElementComponent<'combobox', 'p'>;
/** optional: the app's words, hidden while the value is valid: that one must be picked from the list */
export declare const ComboboxError: PartElementComponent<'combobox', 'p'>;
/** a native popover, with popover="manual": the list and the words under it */
export declare const ComboboxBox: PartElementComponent<'combobox', 'div'>;
/** a ul in it */
export declare const ComboboxList: PartElementComponent<'combobox', 'ul'>;
/** optional: one answer, 0 to about 500, with data-value, which is not empty; with none its value is its words. aria-disabled="true": it is there and cannot be picked */
export declare const ComboboxOption: PartElementComponent<'combobox', 'li'>;
/** what holds the two lines below: a screen reader hears when one of them comes */
export declare const ComboboxSaid: PartElementComponent<'combobox', 'div'>;
/** optional, needed with data-asks: words for the time until the answers are there, with hidden in the markup */
export declare const ComboboxWait: PartElementComponent<'combobox', 'p'>;
/** words for a list with no answer, with hidden in the markup */
export declare const ComboboxNone: PartElementComponent<'combobox', 'p'>;
