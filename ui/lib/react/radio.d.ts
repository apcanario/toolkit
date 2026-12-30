// Made by ui/react.mjs from parts/radio.json and parts/radio.html. Do not edit.
import type {  } from '../radio.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a fieldset; it is the part */
export declare const Radio: PartComponent<'radio', 'fieldset'>;
/** the legend: the question */
export declare const RadioLabel: PartElementComponent<'radio', 'legend'>;
/** a label: it holds the box and its words, and all of it can be tapped */
export declare const RadioItem: PartElementComponent<'radio', 'label'>;
/** an input of the type radio; all of one set have one name */
export declare const RadioBox: PartElementComponent<'radio', 'input'>;
/** the name of the answer */
export declare const RadioWords: PartElementComponent<'radio', 'span'>;
