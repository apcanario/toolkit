// Made by ui/react.mjs from parts/choice.json and parts/choice.html. Do not edit.
import type {  } from '../choice.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, named by aria-label or aria-labelledby. data-many: many of the items */
export declare const Choice: PartComponent<'choice', 'div'>;
/** a button, 2 or more; its value is `value`, data-value, id or its words */
export declare const ChoiceItem: PartElementComponent<'choice', 'button'>;
/** optional, in each item of the part or in none: an img with alt="" or an svg with aria-hidden, before the name. It is cut to 4 by 3 */
export declare const ChoicePicture: PartElementComponent<'choice', 'svg'>;
/** optional: the word of an item that has a picture */
export declare const ChoiceName: PartElementComponent<'choice', 'span'>;
