// Made by ui/react.mjs from parts/range-slider.json and parts/range-slider.html. Do not edit.
import type {  } from '../range-slider.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round all of it; it is the part, and it is heard as a group */
export declare const RangeSlider: PartComponent<'range-slider', 'div'>;
/** optional when the part has aria-label: what the two values are of, "Price" */
export declare const RangeSliderName: PartElementComponent<'range-slider', 'span'>;
/** optional: round the words of the two values */
export declare const RangeSliderWords: PartElementComponent<'range-slider', 'span'>;
/** optional when low has aria-label: the name of the lower thumb, "from". It is read after the name of the part */
export declare const RangeSliderLowLabel: PartElementComponent<'range-slider', 'label'>;
/** optional: an output with the lower value in words */
export declare const RangeSliderLowSays: PartElementComponent<'range-slider', 'output'>;
/** optional in the same way: the name of the higher one, "to" */
export declare const RangeSliderHighLabel: PartElementComponent<'range-slider', 'label'>;
/** optional: the same for the higher one */
export declare const RangeSliderHighSays: PartElementComponent<'range-slider', 'output'>;
/** round the two inputs, and only them: it hears the finger */
export declare const RangeSliderTrack: PartElementComponent<'range-slider', 'div'>;
/** a native input type="range", with a name of its own for the form */
export declare const RangeSliderLow: PartElementComponent<'range-slider', 'input'>;
/** the same, after it, with the same min, max and step */
export declare const RangeSliderHigh: PartElementComponent<'range-slider', 'input'>;
