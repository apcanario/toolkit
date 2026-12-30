// Made by ui/react.mjs from parts/checkbox.json and parts/checkbox.html. Do not edit.
import type {  } from '../checkbox.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a fieldset; it is the part. For one box alone any element */
export declare const Checkbox: PartComponent<'checkbox', 'fieldset'>;
/** optional: the legend, for two boxes or more */
export declare const CheckboxLabel: PartElementComponent<'checkbox', 'legend'>;
/** a label: it holds the box and its words, and all of it can be tapped */
export declare const CheckboxItem: PartElementComponent<'checkbox', 'label'>;
/** an input of the type checkbox. One with data-all leads the others */
export declare const CheckboxBox: PartElementComponent<'checkbox', 'input'>;
/** the name of the box */
export declare const CheckboxWords: PartElementComponent<'checkbox', 'span'>;
