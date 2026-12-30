// Made by ui/react.mjs from parts/handles.json and parts/handles.html. Do not edit.
import type {  } from '../handles.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element, round the stage and the numbers; it is the part */
export declare const Handles: PartComponent<'handles', 'div'>;
/** in the view, one for each thing: any element with a name (aria-label) that says what it is: "The logo". It takes the focus and is one stop of the Tab key */
export declare const HandlesBox: PartElementComponent<'handles', 'div'>;
/** optional, first in the box: what lies there, an img, a text or a canvas. The library makes it as wide and as high as the box says, in px of the work, and as large as the work is. A crop frame has none */
export declare const HandlesThing: PartElementComponent<'handles', 'img'>;
/** in the box, with aria-hidden="true": round the handles. They are for a hand alone: by key and by number one does the same */
export declare const HandlesGrips: PartElementComponent<'handles', 'div'>;
/** in grips, empty, with data-way: one of the eight. An app leaves out what a box must not do: with the four corners alone, and data-keep, a picture is never stretched */
export declare const HandlesGrip: PartElementComponent<'handles', 'span'>;
/** optional, in grips, empty: the handle that turns it */
export declare const HandlesTurn: PartElementComponent<'handles', 'span'>;
/** a group with a name, round a `field` with a `number-field` for each number. With no numbers nobody can place it who cannot drag */
export declare const HandlesNumbers: PartElementComponent<'handles', 'div'>;
/** optional: an empty element, what a screen reader hears of a change: data-text, with {name}, {x}, {y}, {wide}, {high} and {turn} */
export declare const HandlesTold: PartElementComponent<'handles', 'p'>;
