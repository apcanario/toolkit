// Made by ui/react.mjs from parts/at-name.json and parts/at-name.html. Do not edit.
import type {  } from '../at-name.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in the field, round the input, the box and the line that is heard; it is the part */
export declare const AtName: PartComponent<'at-name', 'div'>;
/** a native textarea, or an input with type="text", with an id and a name: the text goes out as one wrote it */
export declare const AtNameInput: PartElementComponent<'at-name', 'textarea'>;
/** optional: a second textarea after it, with a name and hidden. It takes the values of those who are named, one on each line, and goes with the form. What the app wrote there for a name that it has not offered stays for as long as the text stands as it was, from its first sign on. Of two with one name it says which one */
export declare const AtNameValue: PartElementComponent<'at-name', 'textarea'>;
/** a native popover with popover="manual", for the lists and the words under them */
export declare const AtNameBox: PartElementComponent<'at-name', 'div'>;
/** in the box: a ul with an aria-label, one for each sign */
export declare const AtNameList: PartElementComponent<'at-name', 'ul'>;
/** in a list: one answer, 0 to about 500, with data-value; with none its value is its words. aria-disabled="true": it is there and cannot be picked */
export declare const AtNameOption: PartElementComponent<'at-name', 'li'>;
/** optional, in an option: the words that go into the text. With none it is all of the option */
export declare const AtNameName: PartElementComponent<'at-name', 'span'>;
/** optional, in an option, after the name and a space: what one knows it by. It is searched too */
export declare const AtNameMore: PartElementComponent<'at-name', 'span'>;
/** in the box: what holds the lines wait, none and full. A screen reader hears when one comes */
export declare const AtNameSaid: PartElementComponent<'at-name', 'div'>;
/** optional, needed with data-asks: words for the time until the answers are there, with hidden in the markup */
export declare const AtNameWait: PartElementComponent<'at-name', 'p'>;
/** words for a list with no answer, with hidden in the markup */
export declare const AtNameNone: PartElementComponent<'at-name', 'p'>;
/** optional, for an input with maxlength: words for a name that has no room, with hidden in the markup */
export declare const AtNameFull: PartElementComponent<'at-name', 'p'>;
/** an empty element after the box, heard and not seen: how many answers there are, and which key takes one */
export declare const AtNameTold: PartElementComponent<'at-name', 'span'>;
