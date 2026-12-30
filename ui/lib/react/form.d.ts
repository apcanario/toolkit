// Made by ui/react.mjs from parts/form.json and parts/form.html. Do not edit.
import type {  } from '../form.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native form; it is the part */
export declare const Form: PartComponent<'form', 'form'>;
/** optional: the box for what is missing or wrong, at the top, with hidden in the markup */
export declare const FormErrors: PartElementComponent<'form', 'div'>;
/** its name: the app's words */
export declare const FormHeading: PartElementComponent<'form', 'h3'>;
/** optional: a ul in it */
export declare const FormList: PartElementComponent<'form', 'ul'>;
/** one for each field with a rule, with hidden in the markup */
export declare const FormLine: PartElementComponent<'form', 'li'>;
/** a link in the line, href="#<id>": to the field, or to what holds a set of boxes. Its words are the app's: the name of the field, and what to write */
export declare const FormTo: PartElementComponent<'form', 'a'>;
/** optional: the words that say how a field that must be filled in, or one that need not, is marked */
export declare const FormNote: PartElementComponent<'form', 'p'>;
/** optional: a native fieldset */
export declare const FormGroup: PartElementComponent<'form', 'fieldset'>;
/** its legend */
export declare const FormName: PartElementComponent<'form', 'legend'>;
/** optional: what holds the fields of a group. data-columns="2": two columns where there is room */
export declare const FormFields: PartElementComponent<'form', 'div'>;
/** optional: words in the label of a field, for the smaller group: "(optional)", or "(required)" */
export declare const FormMark: PartElementComponent<'form', 'span'>;
/** the button that sends it. With formnovalidate it sends the form as it is */
export declare const FormSend: PartElementComponent<'form', 'button'>;
