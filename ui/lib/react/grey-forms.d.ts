// Made by ui/react.mjs from parts/grey-forms.json and parts/grey-forms.html. Do not edit.
import type {  } from '../grey-forms.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a block round all of it; it is the part, with data-is */
export declare const GreyForms: PartComponent<'grey-forms', 'div'>;
/** optional, directly in it and first: what holds the three lines below. In a page with some of these parts one alone has it, or one hears each of them */
export declare const GreyFormsSaid: PartElementComponent<'grey-forms', 'p'>;
/** words for the wait, with hidden in the markup: "The orders are on their way". They are heard and not seen */
export declare const GreyFormsStart: PartElementComponent<'grey-forms', 'span'>;
/** words for a good end, with hidden in the markup: "3 orders are there". They are heard and not seen */
export declare const GreyFormsDone: PartElementComponent<'grey-forms', 'span'>;
/** words for a bad end and what one can do, with hidden in the markup. They are seen too */
export declare const GreyFormsFailed: PartElementComponent<'grey-forms', 'span'>;
/** directly in it: a block with aria-hidden="true": what is drawn in grey. Nothing in it can be pressed */
export declare const GreyFormsForms: PartElementComponent<'grey-forms', 'div'>;
/** in it, one for each thing that comes: give it the class of that thing, and it has its size */
export declare const GreyFormsShape: PartElementComponent<'grey-forms', 'div'>;
/** optional, in a shape: an empty span in the place of a picture or a face */
export declare const GreyFormsBlock: PartElementComponent<'grey-forms', 'span'>;
/** in a shape: a span round some lines */
export declare const GreyFormsLines: PartElementComponent<'grey-forms', 'span'>;
/** an empty span, as high as one line of words in the same face. --wide says how long it is; the last of some is shorter */
export declare const GreyFormsLine: PartElementComponent<'grey-forms', 'span'>;
/** directly in it, after the forms: where the app puts what came. Empty until then */
export declare const GreyFormsContent: PartElementComponent<'grey-forms', 'ul'>;
